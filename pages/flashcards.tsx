import { useEffect, useState } from "react";
import ScopeSelector from "@/components/scope-selector";
import type { Country } from "@/types";
import { getCountriesForScope, shuffle, type Scope } from "@/utils/quiz";

const knownKey = (scope: Scope) => `atlas:known:${scope}`;

export default function FlashcardsPage() {
	const [scope, setScope] = useState<Scope>("World");
	const [deck, setDeck] = useState<Country[] | null>(null);
	const [known, setKnown] = useState<string[]>([]);
	const [flipped, setFlipped] = useState(false);

	useEffect(() => {
		let stored: string[] = [];
		try {
			stored = JSON.parse(
				localStorage.getItem(knownKey(scope)) ?? "[]",
			) as string[];
		} catch {
			stored = [];
		}
		const knownSet = new Set(stored);
		setKnown(stored);
		setDeck(
			shuffle(
				getCountriesForScope(scope).filter(
					(country) => !knownSet.has(country.cca3),
				),
			),
		);
		setFlipped(false);
	}, [scope]);

	const persistKnown = (next: string[]) => {
		setKnown(next);
		try {
			localStorage.setItem(knownKey(scope), JSON.stringify(next));
		} catch {
			// Storage unavailable — the session still works, just without memory.
		}
	};

	const current = deck?.[0];
	const started = deck !== null;

	const knowIt = () => {
		if (!deck?.length) return;
		const [currentCard, ...rest] = deck;
		persistKnown([...known, currentCard.cca3]);
		setDeck(rest);
		setFlipped(false);
	};

	const revisit = () => {
		if (!deck?.length) return;
		if (deck.length < 2) {
			setFlipped(false);
			return;
		}
		const [currentCard, ...rest] = deck;
		rest.splice(
			1 + Math.floor(Math.random() * rest.length),
			0,
			currentCard,
		);
		setDeck(rest);
		setFlipped(false);
	};

	const resetKnown = () => {
		try {
			localStorage.removeItem(knownKey(scope));
		} catch {
			// Ignore — rebuild the deck regardless.
		}
		setKnown([]);
		setDeck(shuffle(getCountriesForScope(scope)));
		setFlipped(false);
	};

	const total = getCountriesForScope(scope).length;

	return (
		<div className="container-page pt-4 pb-8 md:pt-8 md:pb-0">
			<header className="animate-fade-in mb-5 opacity-0 md:mb-5 md:flex md:items-end md:justify-between md:gap-6">
				<div className="mb-4 md:mb-0">
					<h1 className="text-display text-2xl md:text-4xl">
						Country Flashcards
					</h1>
					<p className="text-muted mt-1 max-w-md text-sm font-light md:text-base">
						Flip a card, learn the country. Mark the ones you
						already know and they won't come back.
					</p>
				</div>
				<ScopeSelector scope={scope} onChange={setScope} />
			</header>

			{started && !current ? (
				<div className="border-accent/30 bg-accent/5 animate-fade-in rounded-elegant relative mx-auto max-w-3xl overflow-hidden border p-10 text-center opacity-0">
					<div
						className="graticule pointer-events-none absolute inset-0 -z-10 opacity-60"
						aria-hidden
					/>
					<span className="stamp mb-4 rotate-1">Deck finished</span>
					<p className="text-display text-3xl tabular-nums">
						{known.length} / {total}
					</p>
					<p className="text-muted mt-2 font-light">
						countries you know
						{scope !== "World" ? ` in ${scope.toLowerCase()}` : ""}
					</p>
					<button
						type="button"
						onClick={resetKnown}
						className="btn-elegant rounded-elegant mt-6"
					>
						Start over with all cards
					</button>
				</div>
			) : !current ? (
				<div className="border-border/40 bg-secondary rounded-elegant mx-auto h-[min(420px,44svh)] max-w-3xl animate-pulse border" />
			) : (
				<div className="animate-fade-in mx-auto max-w-3xl opacity-0">
					<p className="text-muted mb-2.5 text-sm tabular-nums">
						{deck.length} card{deck.length === 1 ? "" : "s"} left
					</p>

					<div
						className="flip-scene cursor-pointer"
						onClick={() => setFlipped((value) => !value)}
					>
						<div
							className={`flip-card relative h-[min(420px,44svh)] w-full ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
						>
							<div className="flip-face border-border/40 bg-card rounded-elegant absolute inset-0 flex flex-col items-center justify-center gap-6 border p-6">
								<img
									src={current.flags.svg}
									alt=""
									className="rounded-elegant border-border/40 bg-card max-h-56 w-auto max-w-full border object-contain p-2 shadow-sm"
								/>
								<span className="text-muted text-[10px] tracking-[0.2em] uppercase">
									Tap to flip
								</span>
							</div>
							<div className="flip-face border-accent/30 bg-card rounded-elegant absolute inset-0 flex [transform:rotateY(180deg)] flex-col items-center justify-center gap-3 border p-6 text-center">
								<p className="text-display text-3xl sm:text-4xl">
									{current.name.common}
								</p>
								{current.capital &&
									current.capital.length > 0 && (
										<p className="text-muted font-light">
											Capital:{" "}
											{current.capital.join(", ")}
										</p>
									)}
								<p className="text-label">{current.region}</p>
							</div>
						</div>
					</div>

					<div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3">
						<button
							type="button"
							onClick={revisit}
							className="btn-elegant tap rounded-elegant h-12 justify-center text-sm"
						>
							Need to revisit
						</button>
						<button
							type="button"
							onClick={knowIt}
							className="tap border-accent/30 bg-accent/10 text-accent hover:bg-accent/15 rounded-elegant inline-flex h-12 items-center justify-center gap-2 border px-4 text-sm font-medium transition-transform duration-200 active:scale-[0.98] sm:hover:-translate-y-0.5"
						>
							Already know this
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
