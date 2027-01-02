import { MoonIcon, SunIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useLinkStatus } from "@void/react";
import { useCountries } from "@/provider/country-provider";

function NavLink({ href, label }: { href: string; label: string }) {
	const { active } = useLinkStatus(href, { activeMatch: "exact" });

	return (
		<Link
			href={href}
			className={`link-hover text-sm transition-colors duration-200 ${
				active ? "text-foreground" : "text-muted hover:text-foreground"
			}`}
		>
			{label}
		</Link>
	);
}

export default function Header() {
	const { theme, toggleTheme } = useCountries();

	return (
		<header className="bg-background/80 sticky top-0 z-50 backdrop-blur-sm">
			<div className="container-page flex items-center justify-between py-2 md:py-3">
				<div className="flex items-center gap-7">
					<Link href="/" className="group tap">
						<h1 className="text-display text-xl tracking-tight transition-opacity duration-300 group-active:opacity-60 md:text-3xl md:group-hover:opacity-70">
							Atlas
						</h1>
					</Link>
					<nav className="hidden items-center gap-5 sm:flex">
						<NavLink href="/" label="Learn" />
						<NavLink href="/explore" label="Explore" />
					</nav>
				</div>

				<button
					onClick={toggleTheme}
					className="tap border-border/40 hover:border-border hover:bg-secondary/50 focus:ring-accent/20 relative flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 focus:ring-2 focus:outline-none"
					aria-label={
						theme === "light"
							? "Switch to dark mode"
							: "Switch to light mode"
					}
				>
					<span className="sr-only">
						{theme === "light" ? "Dark" : "Light"} mode
					</span>
					{theme === "light" ? (
						<HugeiconsIcon
							icon={MoonIcon}
							size={16}
							strokeWidth={1.5}
							className="opacity-70"
						/>
					) : (
						<HugeiconsIcon
							icon={SunIcon}
							size={16}
							strokeWidth={1.5}
							className="opacity-70"
						/>
					)}
				</button>
			</div>
		</header>
	);
}
