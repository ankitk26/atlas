import { SCOPES, SCOPE_LABELS, type Scope } from "@/utils/quiz";

interface Props {
	scope: Scope;
	onChange: (scope: Scope) => void;
}

/**
 * Continent / world choice. Scrolls horizontally on phones so every option
 * stays a comfortable tap target.
 */
export default function ScopeSelector({ scope, onChange }: Props) {
	return (
		<div className="-mx-4 w-[calc(100%+2rem)] [scrollbar-width:none] overflow-x-auto px-4 md:mx-0 md:w-auto md:px-0 [&::-webkit-scrollbar]:hidden">
			<div className="border-border/40 bg-secondary/50 rounded-elegant inline-flex max-w-full gap-1 border p-1">
				{SCOPES.map((option) => (
					<button
						key={option}
						type="button"
						onClick={() => onChange(option)}
						className={`tap rounded-elegant shrink-0 px-3.5 py-1.5 text-sm transition-colors duration-200 ${
							scope === option
								? "bg-accent/10 text-accent font-medium"
								: "text-muted hover:text-foreground"
						}`}
					>
						{SCOPE_LABELS[option]}
					</button>
				))}
			</div>
		</div>
	);
}
