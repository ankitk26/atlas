import TypeGuessQuiz from "@/components/quiz/type-guess-quiz";
import { isCorrectGuess } from "@/utils/quiz";

export default function FlagQuizPage() {
	return (
		<TypeGuessQuiz
			title="Flag Quiz"
			description="Look at the flag and name the country it belongs to."
			placeholder="Enter the country name…"
			prompt={(country) => (
				<img
					src={country.flags.svg}
					alt="Which country is this?"
					className="max-h-52 w-auto max-w-full object-contain sm:max-h-64"
				/>
			)}
			check={(country, guess) => isCorrectGuess(country, guess)}
		/>
	);
}
