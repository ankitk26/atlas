import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useHead } from "@void/react";
import BackButton from "@/components/back-button";
import { formatPopulation } from "@/utils/format-population";
import { countryKey, fetchCountry, prefetchCountry } from "@/utils/queries";

export default function CountryPage() {
	const { code } = useParams<"/countries/[code]">();
	const { data, isPending } = useQuery({
		queryKey: countryKey(code),
		queryFn: () => fetchCountry(code),
	});

	const country = data?.country ?? null;

	useHead({
		title: country?.name.common,
	});

	return (
		<div className="mx-auto w-11/12 max-w-7xl py-8">
			<BackButton />

			{isPending ? (
				<CountrySkeleton />
			) : country ? (
				<CountryDetails code={code} />
			) : (
				<div className="py-20 text-center">
					<p className="text-muted font-light">Country not found</p>
				</div>
			)}
		</div>
	);
}

function CountryDetails({ code }: { code: string }) {
	const queryClient = useQueryClient();
	const { data } = useQuery({
		queryKey: countryKey(code),
		queryFn: () => fetchCountry(code),
	});

	const country = data?.country ?? null;
	const borderCountries = data?.borderCountries ?? [];

	if (!country) {
		return null;
	}

	return (
		<div className="mt-12 grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
			<div className="animate-slide-up opacity-0">
				<div className="rounded-elegant border-border/40 bg-secondary relative aspect-4/3 overflow-hidden border">
					<img
						src={country.flags.svg}
						alt={`Flag of ${country.name.common}`}
						className="absolute inset-0 h-full w-full object-cover"
					/>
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
								<dt className="text-label mb-1">Population</dt>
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
								<dt className="text-label mb-1">Subregion</dt>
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
										{Object.values(country.languages).join(
											", ",
										)}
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
										onMouseEnter={() =>
											prefetchCountry(
												queryClient,
												border.cca2,
											)
										}
										onFocus={() =>
											prefetchCountry(
												queryClient,
												border.cca2,
											)
										}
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
	);
}

function CountrySkeleton() {
	return (
		<div
			aria-hidden
			className="mt-12 grid items-start gap-12 lg:grid-cols-2 lg:gap-20"
		>
			<div className="card-elegant rounded-elegant animate-shimmer aspect-4/3" />

			<div className="space-y-10">
				<div className="animate-shimmer h-10 w-1/2" />
				<div className="grid gap-x-12 gap-y-6 sm:grid-cols-2">
					{Array.from({ length: 10 }, (_, index) => (
						<div key={index} className="space-y-2">
							<div className="animate-shimmer h-3 w-20" />
							<div className="animate-shimmer h-4 w-36" />
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
