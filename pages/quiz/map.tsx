import { useEffect, useMemo, useRef, useState } from "react";
import AnswerDock from "@/components/quiz/answer-dock";
import WorldMap, { type MapFeature } from "@/components/quiz/world-map";
import ScopeSelector from "@/components/scope-selector";
import type { Country } from "@/types";
import { findGuessMatch, getCountriesForScope, type Scope } from "@/utils/quiz";
import { getAllCountries } from "@/utils/rest-countries";

export default function MapQuizPage() {
	const [scope, setScope] = useState<Scope>("World");
	const [features, setFeatures] = useState<MapFeature[] | null>(null);
	const [loadError, setLoadError] = useState(false);
	const [found, setFound] = useState<string[]>([]);
	const [revealed, setRevealed] = useState<string[]>([]);
	const [justFound, setJustFound] = useState<string | null>(null);
	const [guess, setGuess] = useState("");
	const [wrong, setWrong] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const loadMap = () => {
		setFeatures(null);
		setLoadError(false);
		fetch("/world-110m.geojson")
			.then((response) => {
				if (!response.ok) throw new Error("map failed to load");
				return response.json();
			})
			.then((data) => setFeatures(data.features))
			.catch(() => setLoadError(true));
	};

	useEffect(() => {
		loadMap();
	}, []);

	const countryByIso3 = useMemo(() => {
		const map = new Map<string, Country>();
		for (const country of getAllCountries()) map.set(country.cca3, country);
		return map;
	}, []);

	const namesByIso3 = useMemo(() => {
		const record: Record<string, string> = {};
		for (const country of getAllCountries())
			record[country.cca3] = country.name.common;
		return record;
	}, []);

	const targets = useMemo(() => {
		if (!features) return [];
		const iso3s = new Set(
			features
				.map((feature) => feature.properties.iso3)
				.filter((code): code is string => Boolean(code)),
		);
		return getCountriesForScope(scope).filter((country) =>
			iso3s.has(country.cca3),
		);
	}, [features, scope]);

	const activeCca3 = useMemo(
		() => new Set(targets.map((country) => country.cca3)),
		[targets],
	);
	const foundSet = useMemo(() => new Set(found), [found]);
	const revealedSet = useMemo(() => new Set(revealed), [revealed]);

	const total = targets.length;
	const score = found.length;
	const complete = total > 0 && score === total;

	const resetGame = (nextScope: Scope) => {
		setScope(nextScope);
		setFound([]);
		setRevealed([]);
		setJustFound(null);
		setGuess("");
		inputRef.current?.focus();
	};

	const submitGuess = () => {
		const value = guess.trim();
		if (!value) return;

		const match = findGuessMatch(targets, value);
		if (!match) {
			// Flash the outline red and keep the text — no message, no focus loss.
			setWrong(true);
			inputRef.current?.focus();
			return;
		}

		if (foundSet.has(match.cca3)) {
			setGuess("");
			return;
		}

		const nextFound = [...found, match.cca3];
		setFound(nextFound);
		setJustFound(match.cca3);
		setGuess("");
		if (nextFound.length < total) inputRef.current?.focus();
	};

	const giveUp = () => {
		setRevealed(
			targets
				.map((country) => country.cca3)
				.filter((code) => !foundSet.has(code)),
		);
	};

	return (
		<div className="pb-28 md:pb-0">
			<div className="container-page pt-4 md:pt-8">
				<header className="animate-fade-in mb-4 opacity-0 md:mb-4 md:flex md:items-end md:justify-between md:gap-6">
					<div className="mb-4 md:mb-0">
						<h1 className="text-display text-2xl md:text-4xl">
							Map Quiz
						</h1>
						<p className="text-muted mt-1 max-w-md text-sm font-light md:mt-1 md:text-base">
							Type a country, hit enter — it lights up on the
							unlabelled map.
						</p>
					</div>
					<ScopeSelector scope={scope} onChange={resetGame} />
				</header>

				<div className="animate-fade-in stagger-1 mb-3 flex items-center gap-3 opacity-0 md:mb-4 md:gap-4">
					<span className="text-display text-xl tabular-nums md:text-2xl">
						{score} / {total}
					</span>
					<div className="bg-secondary h-1.5 flex-1 overflow-hidden rounded-full md:h-2">
						<div
							className="bg-accent h-full rounded-full transition-all duration-300"
							style={{
								width: `${total ? (score / total) * 100 : 0}%`,
							}}
						/>
					</div>
				</div>

				{loadError ? (
					<div className="border-border bg-secondary rounded-elegant border p-8 text-center">
						<p className="text-muted mb-4">
							The map could not be loaded.
						</p>
						<button
							type="button"
							onClick={loadMap}
							className="btn-elegant rounded-elegant"
						>
							Try again
						</button>
					</div>
				) : !features ? (
					<div className="border-border/40 bg-secondary rounded-elegant aspect-25/13 animate-pulse border" />
				) : (
					<WorldMap
						features={features}
						activeCca3={activeCca3}
						foundCca3={foundSet}
						revealedCca3={revealedSet}
						justFoundCca3={justFound}
						namesByIso3={namesByIso3}
						fitMainland={scope !== "World"}
						onlyActive={scope !== "World"}
					/>
				)}

				{found.length > 0 && (
					<div className="animate-fade-in mt-5 opacity-0">
						<p className="text-label mb-2">Found so far</p>
						<ul className="flex flex-wrap gap-1.5">
							{found.map((code) => (
								<li
									key={code}
									className="border-border/40 bg-secondary rounded-elegant border px-2.5 py-1 text-xs"
								>
									{countryByIso3.get(code)?.name.common}
								</li>
							))}
						</ul>
					</div>
				)}
			</div>

			<AnswerDock wide>
				{complete ? (
					<div className="pb-3 text-center">
						<p className="text-display text-lg">
							Map covered — {score} / {score}!
						</p>
						<button
							type="button"
							onClick={() => resetGame(scope)}
							className="btn-elegant rounded-elegant mt-2 w-full justify-center sm:w-auto"
						>
							Play again
						</button>
					</div>
				) : (
					<div className="pb-3">
						<div className="flex gap-2">
							<input
								ref={inputRef}
								value={guess}
								onChange={(event) =>
									setGuess(event.target.value)
								}
								onKeyDown={(event) => {
									if (event.key === "Enter") submitGuess();
								}}
								onAnimationEnd={() => setWrong(false)}
								placeholder="Country name…"
								autoComplete="off"
								enterKeyHint="go"
								className={`input-elegant rounded-elegant h-12 flex-1 ${
									wrong ? "animate-flash-red" : ""
								}`}
							/>
							<button
								type="button"
								onClick={giveUp}
								className="tap border-border/40 text-muted hover:border-border hover:text-foreground rounded-elegant h-12 shrink-0 border px-4 text-sm transition-colors duration-200"
							>
								Give up
							</button>
						</div>
					</div>
				)}
			</AnswerDock>
		</div>
	);
}
