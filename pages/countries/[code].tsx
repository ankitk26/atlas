import { Link } from "@void/react";
import { useState } from "react";
import BackButton from "@/components/back-button";
import CountryGlobe from "@/components/country-globe";
import { formatPopulation } from "@/utils/format-population";
import type { Props } from "./[code].server";

export default function CountryPage({ country, borderCountries }: Props) {
	const [view, setView] = useState<"flag" | "globe">("flag");

	return (
		<div className="mx-auto w-11/12 max-w-7xl py-8">
			<BackButton />

			<div className="mt-12 grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
				<div className="animate-slide-up opacity-0">
					<div className="mb-4 flex justify-center gap-1">
						{(["flag", "globe"] as const).map((option) => (
							<button
								key={option}
								type="button"
								onClick={() => setView(option)}
								className={
									view === option
										? "bg-accent/10 text-accent rounded-elegant px-4 py-1.5 text-sm"
										: "text-muted hover:text-foreground rounded-elegant px-4 py-1.5 text-sm"
								}
							>
								{option === "flag" ? "Flag" : "Globe"}
							</button>
						))}
					</div>

					<div className="rounded-elegant border-border/40 bg-secondary relative aspect-4/3 overflow-hidden border">
						{view === "flag" ? (
							<img
								src={country.flags.svg}
								alt={`Flag of ${country.name.common}`}
								className="absolute inset-0 h-full w-full object-contain p-3"
							/>
						) : (
							<CountryGlobe
								key={country.cca3}
								cca3={country.cca3}
								borders={country.borders ?? []}
							/>
						)}
					</div>
				</div>

				<div className="animate-slide-up stagger-2 opacity-0">
					<h1 className="text-display font-display mb-8 text-3xl md:text-4xl lg:text-5xl">
						{country.name.common}
					</h1>

					<div className="mb-10 grid gap-x-12 gap-y-6 sm:grid-cols-2">
						<dl className="space-y-4">
							{country.name.official && (
								<div>
									<dt className="text-label mb-1">
										Official Name
									</dt>
									<dd className="text-foreground/80 font-light">
										{country.name.official}
									</dd>
								</div>
							)}
							{country.population > 0 && (
								<div>
									<dt className="text-label mb-1">
										Population
									</dt>
									<dd className="text-foreground/80 font-light">
										{formatPopulation(country.population)}
									</dd>
								</div>
							)}
							<div>
								<dt className="text-label mb-1">Region</dt>
								<dd className="text-foreground/80 font-light">
									{country.region}
								</dd>
							</div>
							{country.subregion && (
								<div>
									<dt className="text-label mb-1">
										Subregion
									</dt>
									<dd className="text-foreground/80 font-light">
										{country.subregion}
									</dd>
								</div>
							)}
							{country.capital && country.capital.length > 0 && (
								<div>
									<dt className="text-label mb-1">Capital</dt>
									<dd className="text-foreground/80 font-light">
										{country.capital.join(", ")}
									</dd>
								</div>
							)}
						</dl>

						<dl className="space-y-4">
							{country.tld && country.tld.length > 0 && (
								<div>
									<dt className="text-label mb-1">
										Top Level Domain
									</dt>
									<dd className="text-foreground/80 font-light">
										{country.tld.join(", ")}
									</dd>
								</div>
							)}
							{country.currencies &&
								Object.keys(country.currencies).length > 0 && (
									<div>
										<dt className="text-label mb-1">
											Currencies
										</dt>
										<dd className="text-foreground/80 font-light">
											{(
												Object.values(
													country.currencies,
												) as Array<{ name: string }>
											)
												.map((c) => c.name)
												.join(", ")}
										</dd>
									</div>
								)}
							{country.languages &&
								Object.keys(country.languages).length > 0 && (
									<div>
										<dt className="text-label mb-1">
											Languages
										</dt>
										<dd className="text-foreground/80 font-light">
											{Object.values(
												country.languages,
											).join(", ")}
										</dd>
									</div>
								)}
						</dl>
					</div>

					{borderCountries.length > 0 && (
						<div>
							<dt className="text-label mb-3 inline-block">
								Border Countries
							</dt>
							<ul className="mt-2 flex flex-wrap gap-2">
								{borderCountries.map((border) => (
									<li key={border.cca2}>
										<Link
											href={`/countries/${border.cca2}`}
											className="btn-elegant rounded-elegant px-4 py-2 text-sm"
										>
											{border.name.common}
										</Link>
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
