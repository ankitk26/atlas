import { useEffect, useRef, useState } from "react";
import AnswerDock from "@/components/quiz/answer-dock";
import ScopeSelector from "@/components/scope-selector";
import type { Country } from "@/types";
import { getCountriesForScope, shuffle, type Scope } from "@/utils/quiz";

interface Props {
	title: string;
	description: string;
	placeholder: string;
	prompt: (country: Country) => React.ReactNode;
	check: (country: Country, guess: string) => boolean;
}

/**
 * Shared "show a prompt, type the answer, press Enter" quiz engine used by
 * the flag quiz and the capitals quiz. The answer lives in a fixed bottom
 * dock on phones, so the prompt card never scrolls out of reach.
 */
export default function TypeGuessQuiz({
	title,
	description,
	placeholder,
	prompt,
	check,
}: Props) {
	const [scope, setScope] = useState<Scope>("World");
	const [deck, setDeck] = useState<Country[]>([]);
	const [index, setIndex] = useState(0);
	const [score, setScore] = useState(0);
	const [revealed, setRevealed] = useState(false);
	const [guess, setGuess] = useState("");
	const [wrong, setWrong] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const buildDeck = (nextScope: Scope) => {
		setDeck(shuffle(getCountriesForScope(nextScope)));
		setIndex(0);
		setScore(0);
		setRevealed(false);
		setGuess("");
	};

	useEffect(() => {
		buildDeck(scope);
		// Deck is rebuilt client-side only to avoid hydration mismatches.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [scope]);

	useEffect(() => {
		if (!revealed) inputRef.current?.focus();
	}, [index, revealed]);

	const current = deck[index];
	const done = deck.length > 0 && index >= deck.length;

	const next = (earned = false) => {
		if (earned) setScore((value) => value + 1);
		setIndex((value) => value + 1);
		setRevealed(false);
		setGuess("");
	};

	const submit = () => {
		if (!current) return;
		if (revealed) {
			next();
			return;
		}
		const value = guess.trim();
		if (!value) return;

		if (check(current, value)) {
			next(true);
		} else {
			// Flash the outline red and keep the text — no message, no focus loss.
			setWrong(true);
			inputRef.current?.focus();
		}
	};

	const skip = () => {
		if (!current) return;
		setRevealed(true);
	};

	return (
		<div className="container-page pb-28 md:pb-0">
			<div className="pt-4 md:pt-8">
				<header className="animate-fade-in mb-5 opacity-0 md:mb-8 md:flex md:items-end md:justify-between md:gap-6">
					<div className="mb-4 md:mb-0">
						<h1 className="text-display text-2xl md:text-4xl">
							{title}
						</h1>
						<p className="text-muted mt-1 max-w-md text-sm font-light md:text-base">
							{description}
						</p>
					</div>
					<ScopeSelector scope={scope} onChange={setScope} />
				</header>

				{done ? (
					<div className="border-accent/30 bg-accent/5 animate-fade-in rounded-elegant relative mx-auto max-w-3xl overflow-hidden border p-10 text-center opacity-0">
						<div
							className="graticule pointer-events-none absolute inset-0 -z-10 opacity-60"
							aria-hidden
						/>
						<span className="stamp mb-4 rotate-1">
							Round complete
						</span>
						<p className="text-display text-4xl tabular-nums md:text-3xl">
							{score} / {deck.length}
						</p>
						<p className="text-muted mt-2 font-light">
							{score === deck.length
								? "Perfect run!"
								: "Keep going — it gets easier every round."}
						</p>
						<button
							type="button"
							onClick={() => buildDeck(scope)}
							className="btn-elegant rounded-elegant mt-6"
						>
							Play again
						</button>
					</div>
				) : !current ? (
					<div className="border-border/40 bg-secondary rounded-elegant mx-auto aspect-4/5 max-w-3xl animate-pulse border sm:aspect-4/3" />
				) : (
					<div className="animate-fade-in mx-auto max-w-3xl opacity-0">
						<div className="mb-3 flex items-center justify-between text-sm">
							<span className="text-muted tabular-nums">
								{index + 1} of {deck.length}
							</span>
							<span className="text-muted tabular-nums">
								Score:{" "}
								<span className="text-accent font-medium">
									{score}
								</span>
							</span>
						</div>
						<div className="bg-secondary mb-4 h-1 overflow-hidden rounded-full md:mb-6">
							<div
								className="bg-accent h-full rounded-full transition-all duration-300"
								style={{
									width: `${(index / deck.length) * 100}%`,
								}}
							/>
						</div>

						<div
							key={current.cca3}
							className="animate-pop flex min-h-[300px] flex-col items-center justify-center gap-4 py-5 sm:min-h-[320px] sm:py-6"
						>
							{prompt(current)}
						</div>
					</div>
				)}
			</div>

			<AnswerDock>
				{revealed ? (
					<div className="pb-3">
						<button
							type="button"
							onClick={() => next()}
							className="tap bg-accent text-background rounded-elegant h-12 w-full text-sm font-medium tracking-wide transition-transform duration-200 active:scale-[0.98] sm:w-auto sm:px-8"
						>
							Next card →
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
									if (event.key === "Enter") submit();
								}}
								onAnimationEnd={() => setWrong(false)}
								placeholder={placeholder}
								autoComplete="off"
								enterKeyHint="go"
								className={`input-elegant rounded-elegant h-12 flex-1 ${
									wrong ? "animate-flash-red" : ""
								}`}
							/>
							<button
								type="button"
								onClick={skip}
								className="tap border-border/40 text-muted hover:border-border hover:text-foreground rounded-elegant h-12 shrink-0 border px-4 text-sm transition-colors duration-200"
							>
								Skip
							</button>
						</div>
					</div>
				)}
			</AnswerDock>
		</div>
	);
}
