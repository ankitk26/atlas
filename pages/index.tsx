import { useQuery } from "@tanstack/react-query";
import CountriesList from "@/components/countries-list";
import FilterCountry from "@/components/filter-country";
import SearchCountry from "@/components/search-country";
import { countriesKey, fetchCountries } from "@/utils/queries";

export default function HomePage() {
	const { data: countries, isPending } = useQuery({
		queryKey: countriesKey,
		queryFn: fetchCountries,
	});

	return (
		<div className="mx-auto w-11/12 max-w-7xl py-8">
			<header className="animate-fade-in mb-12 opacity-0">
				<h2 className="text-display font-display mb-3 text-4xl md:text-5xl lg:text-6xl">
					Explore the World
				</h2>
				<p className="text-muted max-w-lg font-light">
					Discover countries, cultures, and continents. A curated
					collection of nations from every corner of the globe.
				</p>
			</header>

			<div className="animate-fade-in stagger-1 mb-4 flex flex-col gap-4 opacity-0 md:flex-row md:items-center md:justify-between">
				<SearchCountry />
				<FilterCountry />
			</div>

			{isPending ? (
				<CountriesListSkeleton />
			) : (
				<CountriesList countries={countries ?? []} />
			)}
		</div>
	);
}

function CountriesListSkeleton() {
	return (
		<div
			aria-hidden
			className="mt-12 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
		>
			{Array.from({ length: 12 }, (_, index) => (
				<div
					key={index}
					className="card-elegant rounded-elegant animate-shimmer h-64 overflow-hidden"
				/>
			))}
		</div>
	);
}
