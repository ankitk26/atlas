import {
	CompassIcon,
	FlagIcon,
	LandmarkIcon,
	LayersIcon,
	MapIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useLinkStatus } from "@void/react";

const TABS = [
	{ href: "/quiz/map", icon: MapIcon, label: "Map" },
	{ href: "/quiz/flags", icon: FlagIcon, label: "Flags" },
	{ href: "/flashcards", icon: LayersIcon, label: "Cards" },
	{ href: "/capitals", icon: LandmarkIcon, label: "Capitals" },
	{ href: "/explore", icon: CompassIcon, label: "Explore" },
] as const;

function Tab({
	href,
	icon,
	label,
}: {
	href: string;
	icon: (typeof TABS)[number]["icon"];
	label: string;
}) {
	const { active } = useLinkStatus(href);

	return (
		<Link
			href={href}
			className={`tap flex flex-col items-center gap-1 py-2 text-[10px] font-medium tracking-wide transition-colors duration-200 ${
				active ? "text-accent" : "text-muted hover:text-foreground"
			}`}
		>
			<HugeiconsIcon
				icon={icon}
				size={20}
				strokeWidth={active ? 2 : 1.5}
			/>
			{label}
			<span
				className={`h-1 w-1 rounded-full ${
					active ? "bg-accent" : "bg-transparent"
				}`}
			/>
		</Link>
	);
}

/**
 * Fixed bottom tab bar for phones. Hidden on the quiz screens, where the
 * answer dock takes over the bottom edge.
 */
export default function MobileNav() {
	const { active: onMap } = useLinkStatus("/quiz/map");
	const { active: onFlags } = useLinkStatus("/quiz/flags");
	const { active: onCapitals } = useLinkStatus("/capitals");

	if (onMap || onFlags || onCapitals) return null;

	return (
		<nav className="dock border-border/40 bg-background/90 border-t backdrop-blur-md md:hidden">
			<div className="mx-auto grid max-w-lg grid-cols-5">
				{TABS.map((tab) => (
					<Tab
						key={tab.href}
						href={tab.href}
						icon={tab.icon}
						label={tab.label}
					/>
				))}
			</div>
		</nav>
	);
}
