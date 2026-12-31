import countriesData from "@/data/countries.json";
import type { Country } from "@/types";

/**
 * Snapshot of the REST Countries v5 API (2026-12-31). Country data changes
 * rarely, so it ships with the app: every lookup is a synchronous array
 * scan and no page waits on the upstream API at runtime.
 */
const snapshot = countriesData as Country[];

const countries = snapshot
	.filter((country) => country.cca2 && country.cca3)
	.sort((a, b) => a.name.common.localeCompare(b.name.common));

export function getAllCountries(): Country[] {
	return countries;
}

export function getCountryByCode(countryCode: string): Country | null {
	const code = countryCode.toUpperCase();
	return (
		countries.find(
			(country) => country.cca2 === code || country.cca3 === code,
		) ?? null
	);
}

export function getBorderCountries(country: Country): Country[] {
	const codes = new Set(
		(country.borders ?? []).map((code) => code.toUpperCase()),
	);

	return countries
		.filter(
			(neighbor) => codes.has(neighbor.cca3) || codes.has(neighbor.cca2),
		)
		.sort((a, b) => a.name.common.localeCompare(b.name.common));
}
