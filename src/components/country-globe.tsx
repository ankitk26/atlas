import { useRouter } from "@void/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getAllCountries } from "@/utils/rest-countries";

interface Props {
	cca3: string;
	borders: string[];
}

interface GeoFeature {
	properties: {
		iso2: string | null;
		iso3: string | null;
		name: string;
	};
}

type WorldFeature = GeoFeature & {
	geometry: {
		type: string;
		coordinates: number[][][][];
	};
};

/** Turn an app CSS color variable into an hsl(a) string three.js can parse. */
function themeColor(variable: string, alpha = 1): string {
	const parts = getComputedStyle(document.documentElement)
		.getPropertyValue(variable)
		.trim()
		.split(/\s+/)
		.map((part) => Number.parseFloat(part));

	const [hue, sat, light] = parts;

	if (![hue, sat, light].every(Number.isFinite)) {
		return alpha === 1 ? "#808080" : "rgba(128,128,128," + alpha + ")";
	}

	return alpha === 1
		? `hsl(${hue},${sat}%,${light}%)`
		: `hsla(${hue},${sat}%,${light}%,${alpha})`;
}

/**
 * Center of a feature's largest ring. Averaging unit vectors instead of raw
 * degrees keeps results correct across the antimeridian (Fiji, Russia, NZ).
 */
function centroidOf(feature: WorldFeature): { lat: number; lng: number } {
	const geometry = feature.geometry;
	const rings =
		geometry.type === "Polygon"
			? [geometry.coordinates]
			: geometry.coordinates;

	let longest: number[][] = [];
	for (const ring of rings) {
		const outer = (ring[0] ?? []) as unknown as number[][];
		if (outer.length > longest.length) longest = outer;
	}

	let x = 0;
	let y = 0;
	let z = 0;
	for (const [lngDeg, latDeg] of longest) {
		const lng = (lngDeg * Math.PI) / 180;
		const lat = (latDeg * Math.PI) / 180;
		x += Math.cos(lat) * Math.cos(lng);
		y += Math.cos(lat) * Math.sin(lng);
		z += Math.sin(lat);
	}

	const count = longest.length || 1;
	x /= count;
	y /= count;
	z /= count;

	return {
		lat: (Math.asin(z) * 180) / Math.PI,
		lng: (Math.atan2(y, x) * 180) / Math.PI,
	};
}

export default function CountryGlobe({ cca3, borders }: Props) {
	const router = useRouter();
	const containerRef = useRef<HTMLDivElement>(null);
	const [status, setStatus] = useState<"loading" | "ready" | "error">(
		"loading",
	);
	const [hoveredName, setHoveredName] = useState<string | null>(null);

	// Router identity isn't stable across renders; keep the effect keyed on
	// the country only.
	const routerRef = useRef(router);
	routerRef.current = router;

	const borderKey = useMemo(() => borders.join(","), [borders]);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		let disposed = false;
		let teardown: (() => void) | undefined;

		const borderSet = new Set(borderKey ? borderKey.split(",") : []);
		const names = new Map(
			getAllCountries().map((country) => [
				country.cca3,
				country.name.common,
			]),
		);

		void Promise.all([
			import("globe.gl"),
			fetch("/world-110m.geojson").then((response) => response.json()),
		])
			.then(([{ default: Globe }, world]) => {
				if (disposed) return;

				const features = (world as { features: WorldFeature[] })
					.features;
				let hoveredCode: string | null = null;

				const plain = themeColor("--foreground", 0.16);
				const neighbor = themeColor("--accent", 0.4);
				const neighborHover = themeColor("--accent", 0.85);
				const stroke = themeColor("--card", 0.4);

				const capColor = (feature: object): string => {
					const code = (feature as GeoFeature).properties.iso3;
					if (!code) return plain;
					if (code === cca3) return themeColor("--accent");
					if (borderSet.has(code)) {
						return code === hoveredCode ? neighborHover : neighbor;
					}
					return plain;
				};

				const altitudeOf = (feature: object): number => {
					const code = (feature as GeoFeature).properties.iso3;
					if (code === cca3) return 0.06;
					if (code && borderSet.has(code)) return 0.035;
					return 0.006;
				};

				const globe = new Globe(container, { animateIn: true })
					.backgroundColor("rgba(0,0,0,0)")
					.showAtmosphere(true)
					.atmosphereColor(themeColor("--accent"))
					.atmosphereAltitude(0.12)
					.polygonsData(features)
					.polygonCapColor(capColor)
					.polygonSideColor(() => "rgba(0,0,0,0)")
					.polygonStrokeColor(() => stroke)
					.polygonAltitude(altitudeOf)
					.onPolygonHover((feature) => {
						hoveredCode = feature
							? ((feature as GeoFeature).properties.iso3 ?? null)
							: null;
						// Re-assign the accessors so three-globe repaints.
						globe.polygonCapColor(capColor);
						globe.polygonAltitude(altitudeOf);

						container.style.cursor =
							hoveredCode && borderSet.has(hoveredCode)
								? "pointer"
								: "";

						setHoveredName(
							hoveredCode
								? (names.get(hoveredCode) ??
										(feature as GeoFeature).properties.name)
								: null,
						);
					})
					.onPolygonClick((feature) => {
						const { iso2, iso3 } = (feature as GeoFeature)
							.properties;

						if (iso3 && iso2 && borderSet.has(iso3)) {
							void routerRef.current.visit(`/countries/${iso2}`);
						}
					});

				// Face the selected country; fall back to a neighbor when the
				// selected one is too small for the 110m geometry.
				const selected = features.find(
					(feature) => feature.properties.iso3 === cca3,
				);
				let pov = { lat: 20, lng: 0 };
				const neighborFeatures = features.filter(
					(feature) =>
						feature.properties.iso3 &&
						borderSet.has(feature.properties.iso3),
				);
				if (selected) {
					pov = centroidOf(selected);
				} else if (neighborFeatures.length > 0) {
					pov = centroidOf(neighborFeatures[0]);
				}
				globe.pointOfView({ ...pov, altitude: 2.2 }, 0);

				const controls = globe.controls();
				controls.autoRotate = true;
				controls.autoRotateSpeed = 0.7;
				controls.enableDamping = true;
				controls.enablePan = false;
				controls.minDistance = 150;
				controls.maxDistance = 520;
				const stopSpin = () => {
					controls.autoRotate = false;
				};
				controls.addEventListener("start", stopSpin);

				const resize = () => {
					if (container.clientWidth && container.clientHeight) {
						globe.width(container.clientWidth);
						globe.height(container.clientHeight);
					}
				};
				resize();
				const observer = new ResizeObserver(resize);
				observer.observe(container);

				teardown = () => {
					observer.disconnect();
					controls.removeEventListener("start", stopSpin);
					(
						globe as unknown as { _destructor?: () => void }
					)._destructor?.();
				};

				setStatus("ready");
			})
			.catch(() => {
				if (!disposed) setStatus("error");
			});

		return () => {
			disposed = true;
			teardown?.();
		};
	}, [cca3, borderKey]);

	return (
		<div className="relative h-full w-full">
			<div ref={containerRef} className="absolute inset-0" />

			{status === "loading" && (
				<div className="absolute inset-0 grid place-items-center">
					<p className="text-muted text-sm">Loading globe…</p>
				</div>
			)}

			{status === "error" && (
				<div className="absolute inset-0 grid place-items-center">
					<p className="text-muted text-sm">
						3D preview is not available here
					</p>
				</div>
			)}

			{status === "ready" && hoveredName && (
				<div className="bg-card/90 rounded-elegant absolute bottom-3 left-3 px-3 py-1.5 text-sm">
					{hoveredName}
				</div>
			)}
		</div>
	);
}
