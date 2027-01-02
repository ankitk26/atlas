import CountriesList from "@/components/countries-list";
import FilterCountry from "@/components/filter-country";
import SearchCountry from "@/components/search-country";
import { getAllCountries } from "@/utils/rest-countries";

export default function ExplorePage() {
	const countries = getAllCountries();

	return (
		<div className="container-page pt-6 pb-8 md:py-8">
			<header className="animate-fade-in mb-6 opacity-0 md:mb-12">
				<span className="stamp mb-3 -rotate-1 md:mb-4">
					The archive
				</span>
				<h2 className="text-display mb-2 text-3xl md:mb-3 md:text-5xl lg:text-6xl">
					Explore the World
				</h2>
				<p className="text-muted max-w-lg text-sm font-light md:text-base">
					Discover countries, cultures, and continents. A curated
					collection of nations from every corner of the globe.
				</p>
			</header>

			<div className="animate-fade-in stagger-1 mb-4 flex flex-col gap-4 opacity-0 md:flex-row md:items-center md:justify-between">
				<SearchCountry />
				<FilterCountry />
			</div>

			<CountriesList countries={countries} />
		</div>
	);
}
