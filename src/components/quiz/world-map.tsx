import {
	AddIcon,
	MinusSignIcon,
	RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { useEffect, useMemo, useRef, useState } from "react";

export interface MapFeature {
	type: "Feature";
	properties: { iso2: string | null; iso3: string | null; name: string };
	geometry: { type: string; coordinates: unknown };
}

interface Props {
	features: MapFeature[];
	activeCca3: Set<string>;
	foundCca3: Set<string>;
	revealedCca3: Set<string>;
	justFoundCca3: string | null;
	/** Country name per ISO-3 code, for labels on found countries. */
	namesByIso3: Record<string, string>;
	/** Frame continents by mainland polygons, ignoring territories. */
	fitMainland: boolean;
	/** Draw only the scope's countries, hiding the rest of the world. */
	onlyActive: boolean;
}

const WIDTH = 1000;
const HEIGHT = 520;
const MIN_VIEW = WIDTH / 40;

/** Call back for every [lon, lat] point in a Polygon/MultiPolygon. */
function forEachCoord(
	node: unknown,
	cb: (point: [number, number]) => void,
): void {
	if (!Array.isArray(node)) return;
	if (typeof node[0] === "number") cb(node as [number, number]);
	else for (const child of node) forEachCoord(child, cb);
}

/** Balance a country name onto at most two centered lines. */
function wrapName(name: string): string[] {
	if (name.length <= 11 || !name.includes(" ")) return [name];
	const words = name.split(" ");
	let best: string[] = [name];
	let minDiff = Number.POSITIVE_INFINITY;
	for (let i = 1; i < words.length; i++) {
		const top = words.slice(0, i).join(" ");
		const bottom = words.slice(i).join(" ");
		const diff = Math.abs(top.length - bottom.length);
		if (diff < minDiff) {
			minDiff = diff;
			best = [top, bottom];
		}
	}
	return best;
}

/** Unlabelled SVG world map. Interactive feedback comes from fill colors. */
export default function WorldMap({
	features,
	activeCca3,
	foundCca3,
	revealedCca3,
	justFoundCca3,
	namesByIso3,
	fitMainland,
	onlyActive,
}: Props) {
	const projection = useMemo(() => {
		const proj = geoNaturalEarth1();
		proj.fitExtent(
			[
				[2, 2],
				[WIDTH - 2, HEIGHT - 2],
			],
			{
				type: "FeatureCollection" as const,
				features: features as never[],
			},
		);
		return proj;
	}, [features]);

	const paths = useMemo(() => {
		const path = geoPath(projection);
		return features.map((feature) => {
			const bounds = path.bounds(feature as never);
			return {
				iso3: feature.properties.iso3,
				d: path(feature as never) ?? "",
				centroid: path.centroid(feature as never),
				bboxW: bounds[1][0] - bounds[0][0],
			};
		});
	}, [projection, features]);

	// Full map and the fitted view for the current scope, so the reset
	// button can return to the continent framing.
	const fullView = { x: 0, y: 0, w: WIDTH, h: HEIGHT };
	const [view, setView] = useState(fullView);
	const [fit, setFit] = useState(fullView);

	// When the scope changes, frame the active countries. For continents
	// each country contributes only its largest polygon — the mainland —
	// so territories (French Guiana, the Canaries, Svalbard…) never
	// stretch the view. Percentiles then trim antimeridian stragglers.
	useEffect(() => {
		if (activeCca3.size === 0) return;
		const xs: number[] = [];
		const ys: number[] = [];
		const collect = (node: unknown) =>
			forEachCoord(node, (point) => {
				const projected = projection(point);
				if (projected) {
					xs.push(projected[0]);
					ys.push(projected[1]);
				}
			});

		for (const feature of features) {
			const iso3 = feature.properties.iso3;
			if (!iso3 || !activeCca3.has(iso3)) continue;
			const geometry = feature.geometry;
			const polygons =
				geometry.type === "Polygon"
					? [geometry.coordinates]
					: geometry.type === "MultiPolygon"
						? (geometry.coordinates as unknown[])
						: [];

			if (fitMainland && polygons.length > 1) {
				let mainland: unknown = null;
				let bestArea = -1;
				for (const polygon of polygons) {
					let minX = Number.POSITIVE_INFINITY;
					let minY = Number.POSITIVE_INFINITY;
					let maxX = Number.NEGATIVE_INFINITY;
					let maxY = Number.NEGATIVE_INFINITY;
					let ok = true;
					forEachCoord(polygon, (point) => {
						const projected = projection(point);
						if (!projected) {
							ok = false;
							return;
						}
						minX = Math.min(minX, projected[0]);
						minY = Math.min(minY, projected[1]);
						maxX = Math.max(maxX, projected[0]);
						maxY = Math.max(maxY, projected[1]);
					});
					if (!ok) continue;
					const area = (maxX - minX) * (maxY - minY);
					if (area > bestArea) {
						bestArea = area;
						mainland = polygon;
					}
				}
				if (mainland) collect(mainland);
			} else {
				collect(geometry.coordinates);
			}
		}
		if (xs.length < 2) return;
		xs.sort((a, b) => a - b);
		ys.sort((a, b) => a - b);
		const pick = (values: number[], p: number) =>
			values[
				Math.min(values.length - 1, Math.floor(p * (values.length - 1)))
			];
		const low = fitMainland ? 0.01 : 0.02;
		const high = fitMainland ? 0.99 : 0.98;
		let x0 = pick(xs, low);
		let x1 = pick(xs, high);
		let y0 = pick(ys, low);
		let y1 = pick(ys, high);
		const padX = Math.max(14, (x1 - x0) * 0.07);
		const padY = Math.max(14, (y1 - y0) * 0.07);
		x0 -= padX;
		x1 += padX;
		y0 -= padY;
		y1 += padY;

		// Clamp the tight frame inside the full map. The SVG letterboxes
		// content on its own, so the frame can hug the continent.
		const w = Math.min(x1 - x0, WIDTH);
		const h = Math.min(y1 - y0, HEIGHT);
		const rect = {
			x: Math.max(0, Math.min((x0 + x1) / 2 - w / 2, WIDTH - w)),
			y: Math.max(0, Math.min((y0 + y1) / 2 - h / 2, HEIGHT - h)),
			w,
			h,
		};
		setFit(rect);
		setView(rect);
	}, [activeCca3, features, projection, fitMainland]);

	const dragRef = useRef<{
		px: number;
		py: number;
		view: typeof view;
	} | null>(null);

	const zoom = (factor: number) => {
		setView((current) => {
			const w = Math.min(WIDTH, Math.max(MIN_VIEW, current.w * factor));
			const h = (w * HEIGHT) / WIDTH;
			const cx = current.x + current.w / 2;
			const cy = current.y + current.h / 2;
			return {
				x: Math.min(Math.max(0, cx - w / 2), Math.max(0, WIDTH - w)),
				y: Math.min(Math.max(0, cy - h / 2), Math.max(0, HEIGHT - h)),
				w,
				h,
			};
		});
	};

	const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
		dragRef.current = { px: event.clientX, py: event.clientY, view };
		event.currentTarget.setPointerCapture(event.pointerId);
	};

	const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
		const drag = dragRef.current;
		if (!drag) return;
		const rect = event.currentTarget.getBoundingClientRect();
		const dx = ((event.clientX - drag.px) * drag.view.w) / rect.width;
		const dy = ((event.clientY - drag.py) * drag.view.h) / rect.height;
		setView({
			...drag.view,
			x: Math.min(Math.max(0, drag.view.x - dx), WIDTH - drag.view.w),
			y: Math.min(Math.max(0, drag.view.y - dy), HEIGHT - drag.view.h),
		});
	};

	const onPointerUp = () => {
		dragRef.current = null;
	};

	// Sporcle-style leader labels for countries too small to hold text:
	// a dot on the country, the name off to the side on a line. Positions
	// are resolved per side so stacked neighbors never overlap.
	const smallLabels = useMemo(() => {
		const fs = 12 * (view.w / WIDTH);
		const dx = fs * 1.7;
		const entries: Array<{
			iso3: string;
			name: string;
			revealed: boolean;
			x: number;
			y: number;
			lx: number;
			ly: number;
			left: boolean;
			dot: number;
			fs: number;
		}> = [];

		for (const path of paths) {
			const iso3 = path.iso3 ?? "";
			const revealed = revealedCca3.has(iso3);
			if (!foundCca3.has(iso3) && !revealed) continue;
			const name = namesByIso3[iso3];
			if (!name || !path.centroid) continue;
			if (path.bboxW >= view.w * 0.04) continue;

			const hash = iso3
				.split("")
				.reduce((sum, char) => sum + char.charCodeAt(0), 0);
			let left = hash % 2 === 0;
			if (path.centroid[0] - dx < view.x + fs * 6) left = false;
			if (path.centroid[0] + dx > view.x + view.w - fs * 6) left = true;

			entries.push({
				iso3,
				name,
				revealed,
				x: path.centroid[0],
				y: path.centroid[1],
				lx: left ? path.centroid[0] - dx : path.centroid[0] + dx,
				ly: path.centroid[1],
				left,
				dot: Math.max(fs * 0.2, view.w * 0.0022),
				fs,
			});
		}

		// Per side: sort top to bottom and push labels apart to a minimum
		// vertical gap so the text never stacks, clamped to the view.
		const minGap = fs * 1.2;
		for (const side of [true, false]) {
			const column = entries
				.filter((entry) => entry.left === side)
				.sort((a, b) => a.y - b.y);
			let prev = view.y + fs * 0.5;
			for (const entry of column) {
				const wanted = entry.y - fs * 0.6;
				entry.ly = Math.max(wanted, prev + minGap);
				prev = entry.ly;
			}
		}
		return entries;
	}, [paths, foundCca3, revealedCca3, view, namesByIso3]);

	return (
		<div className="border-border/40 bg-card rounded-elegant relative overflow-hidden border">
			<svg
				viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
				className="block max-h-[48vh] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerLeave={onPointerUp}
				role="img"
				aria-label="Unlabelled world map"
			>
				<g>
					{paths.map((path) => {
						const iso3 = path.iso3 ?? "";
						if (onlyActive && !activeCca3.has(iso3)) return null;
						const isActive = activeCca3.has(iso3);
						const isFound = foundCca3.has(iso3);
						const isRevealed = revealedCca3.has(iso3);
						const isJustFound = justFoundCca3 === iso3;

						let fill = "hsl(var(--muted) / 0.15)";
						if (isFound) fill = "hsl(var(--accent))";
						else if (isRevealed) fill = "hsl(var(--accent) / 0.35)";
						else if (isActive) fill = "hsl(var(--muted) / 0.4)";

						return (
							<path
								key={iso3 || path.d.slice(0, 24)}
								d={path.d}
								fill={fill}
								stroke="hsl(var(--card))"
								strokeWidth={isJustFound ? 1.4 : 0.5}
								className={
									isJustFound
										? "animate-pop origin-center"
										: undefined
								}
							/>
						);
					})}
				</g>

				<g>
					{paths.map((path) => {
						const iso3 = path.iso3 ?? "";
						const isFound = foundCca3.has(iso3);
						const isRevealed = revealedCca3.has(iso3);
						if (!isFound && !isRevealed) return null;

						const name = namesByIso3[iso3];
						if (!name || !path.centroid) return null;
						// Countries too small for inline text are labeled
						// with leader lines in the block below.
						if (path.bboxW < view.w * 0.04) return null;

						// Font scales with the view so labels keep a
						// constant, readable size on screen at every zoom.
						const fs = 12 * (view.w / WIDTH);
						const lines = wrapName(name);

						return (
							<text
								key={`label-${iso3}`}
								x={path.centroid[0]}
								y={path.centroid[1]}
								textAnchor="middle"
								dominantBaseline="central"
								className="pointer-events-none select-none"
								fontSize={fs}
								fontWeight={600}
								// White on the solid accent fill; the theme's
								// text color on the translucent reveal fill.
								fill={
									isFound
										? "hsl(0 0% 100% / 0.95)"
										: "hsl(var(--foreground) / 0.85)"
								}
								stroke={
									isFound
										? "hsl(0 0% 10% / 0.85)"
										: "hsl(var(--card))"
								}
								strokeWidth={fs * 0.18}
								paintOrder="stroke"
								strokeLinejoin="round"
							>
								{lines.map((line, index) => (
									<tspan
										key={line}
										x={path.centroid[0]}
										dy={
											lines.length === 1
												? 0
												: (index === 0 ? -0.55 : 1.1) *
													fs
										}
									>
										{line}
									</tspan>
								))}
							</text>
						);
					})}
				</g>

				<g>
					{smallLabels.map((label) => (
						<g
							key={`leader-${label.iso3}`}
							className="pointer-events-none select-none"
						>
							<line
								x1={label.x}
								y1={label.y}
								x2={label.lx}
								y2={label.ly}
								stroke="hsl(var(--foreground) / 0.55)"
								strokeWidth={label.fs * 0.07}
							/>
							<circle
								cx={label.x}
								cy={label.y}
								r={label.dot}
								fill={
									label.revealed
										? "hsl(var(--accent) / 0.6)"
										: "hsl(var(--accent))"
								}
								stroke="hsl(var(--card))"
								strokeWidth={label.fs * 0.05}
							/>
							<text
								x={label.lx}
								y={label.ly}
								textAnchor={label.left ? "end" : "start"}
								dominantBaseline="central"
								fontSize={label.fs * 0.85}
								fontWeight={600}
								fill="hsl(var(--foreground) / 0.9)"
								stroke="hsl(var(--card))"
								strokeWidth={label.fs * 0.16}
								paintOrder="stroke"
								strokeLinejoin="round"
							>
								{label.name}
							</text>
						</g>
					))}
				</g>
			</svg>

			<div className="absolute top-3 right-3 flex flex-col gap-1">
				<button
					type="button"
					onClick={() => zoom(0.65)}
					className="tap border-border/40 bg-card/90 hover:border-border rounded-elegant flex h-8 w-8 items-center justify-center border"
					aria-label="Zoom in"
				>
					<HugeiconsIcon icon={AddIcon} size={14} strokeWidth={1.5} />
				</button>
				<button
					type="button"
					onClick={() => zoom(1.55)}
					className="tap border-border/40 bg-card/90 hover:border-border rounded-elegant flex h-8 w-8 items-center justify-center border"
					aria-label="Zoom out"
				>
					<HugeiconsIcon
						icon={MinusSignIcon}
						size={14}
						strokeWidth={1.5}
					/>
				</button>
				<button
					type="button"
					onClick={() => setView(fit)}
					className="tap border-border/40 bg-card/90 hover:border-border rounded-elegant flex h-8 w-8 items-center justify-center border"
					aria-label="Reset view"
				>
					<HugeiconsIcon
						icon={RefreshIcon}
						size={13}
						strokeWidth={1.5}
					/>
				</button>
			</div>
		</div>
	);
}
