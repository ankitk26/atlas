import type { ReactNode } from "react";

interface Props {
	/** The primary answer control (an input or button row). */
	children: ReactNode;
	/** Secondary action, e.g. "Give up" or "Skip". */
	secondary?: ReactNode;
	/** Span the shared page container instead of the narrow quiz column. */
	wide?: boolean;
}

/**
 * Fixed bottom dock where thumb-reachable answers live on quiz screens.
 * It replaces the tab bar there, so pages using it should hide content
 * behind it with generous bottom padding.
 */
export default function AnswerDock({
	children,
	secondary,
	wide = false,
}: Props) {
	return (
		<div className="dock border-border/40 bg-background/90 border-t shadow-[0_-8px_24px_hsl(var(--foreground)/0.06)] backdrop-blur-md">
			<div
				className={
					wide
						? "container-page pt-3"
						: "mx-auto w-full max-w-3xl px-4 pt-3"
				}
			>
				{children}
				{secondary && <div className="mt-2">{secondary}</div>}
			</div>
		</div>
	);
}
