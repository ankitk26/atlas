import {
	ChevronRightIcon,
	FlagIcon,
	LandmarkIcon,
	LayersIcon,
	MapIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@void/react";

const MODES = [
	{
		href: "/quiz/map",
		icon: MapIcon,
		stagger: "stagger-1",
		title: "Map Quiz",
		description:
			"Type a country, hit enter, watch it light up on the unlabelled map.",
	},
	{
		href: "/quiz/flags",
		icon: FlagIcon,
		stagger: "stagger-2",
		title: "Flag Quiz",
		description: "A flag on screen — name the country it belongs to.",
	},
	{
		href: "/flashcards",
		icon: LayersIcon,
		stagger: "stagger-3",
		title: "Flashcards",
		description: "Flip at your own pace. What you know never comes back.",
	},
	{
		href: "/capitals",
		icon: LandmarkIcon,
		stagger: "stagger-4",
		title: "Capitals",
		description: "See a country, recall its capital city.",
	},
];

export default function HomePage() {
	return (
		<div className="container-page pb-4 md:py-12">
			<header className="animate-fade-in relative mb-8 opacity-0 md:mb-12">
				<div
					className="graticule pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10"
					aria-hidden
				/>
				<h1 className="text-display mb-3 text-4xl md:text-5xl lg:text-6xl">
					Learn the World
				</h1>
				<p className="text-muted max-w-md font-light">
					Maps, flags, flashcards and capitals. Practice the whole
					world, or focus on a single continent.
				</p>
			</header>

			<div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
				{MODES.map((mode) => (
					<Link
						key={mode.href}
						href={mode.href}
						className={`card-elegant tap group animate-fade-in ${mode.stagger} rounded-elegant relative block overflow-hidden p-5 opacity-0 transition-transform duration-200 active:scale-[0.98] sm:p-7 md:hover:-translate-y-1`}
					>
						<div className="flex items-start justify-between gap-3">
							<div className="bg-accent/10 text-accent rounded-elegant inline-flex h-10 w-10 shrink-0 items-center justify-center md:h-11 md:w-11">
								<HugeiconsIcon
									icon={mode.icon}
									size={20}
									strokeWidth={1.5}
								/>
							</div>
							<HugeiconsIcon
								icon={ChevronRightIcon}
								size={18}
								strokeWidth={1.5}
								className="text-muted mt-2 transition-transform duration-200 md:group-hover:translate-x-1"
							/>
						</div>
						<h2 className="text-display mt-4 text-lg md:text-xl">
							{mode.title}
						</h2>
						<p className="text-muted mt-1.5 text-sm font-light">
							{mode.description}
						</p>
					</Link>
				))}
			</div>
		</div>
	);
}
