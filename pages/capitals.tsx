import TypeGuessQuiz from "@/components/quiz/type-guess-quiz";
import { isCorrectCapital } from "@/utils/quiz";

export default function CapitalsPage() {
	return (
		<TypeGuessQuiz
			title="Capitals"
			description="See a country — type its capital city."
			placeholder="Enter the capital…"
			prompt={(country) => (
				<>
					<img
						src={country.flags.svg}
						alt=""
						className="max-h-52 w-auto max-w-full object-contain sm:max-h-64"
					/>
					<p className="text-display mt-4 text-center text-3xl sm:text-4xl">
						{country.name.common}
					</p>
				</>
			)}
			check={(country, guess) => isCorrectCapital(country, guess)}
		/>
	);
}
