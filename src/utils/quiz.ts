import type { Country } from "@/types";
import { getAllCountries } from "@/utils/rest-countries";

/** Regions offered as quiz scopes. The Americas split north/south. */
export const SCOPES = [
	"World",
	"Africa",
	"North America",
	"South America",
	"Asia",
	"Europe",
	"Oceania",
] as const;

export type Scope = (typeof SCOPES)[number];

/** Whether a country belongs to a scope; the Americas split by subregion. */
export function isInScope(country: Country, scope: Scope): boolean {
	if (scope === "World") return country.region !== "Antarctic";
	if (scope === "North America")
		return (
			country.region === "Americas" &&
			country.subregion !== "South America"
		);
	if (scope === "South America") return country.subregion === "South America";
	return country.region === scope;
}

/** Countries for a scope; "World" skips Antarctic territories. */
export function getCountriesForScope(scope: Scope): Country[] {
	return getAllCountries().filter((country) => isInScope(country, scope));
}

/**
 * Normalize a name for comparison: case/diacritic/punctuation-insensitive.
 * "St. Lucia", "côte d'Ivoire", "the Gambia" all become simple forms.
 */
export function normalizeName(value: string): string {
	return value
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/&/g, "and")
		.replace(/\bst\.?\b/g, "saint")
		.replace(/[.'’]/g, "")
		.replace(/[-,]/g, " ")
		.replace(/^the /, "")
		.replace(/\s+/g, " ")
		.trim();
}

/** Accepted alternative names, keyed by ISO 3166-1 alpha-3 code. */
const ALIASES: Record<string, string[]> = {
	USA: ["us", "usa", "america", "united states of america"],
	GBR: ["uk", "great britain", "britain"],
	RUS: ["russian federation"],
	CIV: ["cote d'ivoire", "ivory coast"],
	CZE: ["czech republic"],
	COD: [
		"dr congo",
		"drc",
		"democratic republic of congo",
		"congo kinshasa",
		"congo democratic republic",
	],
	COG: ["republic of the congo", "congo brazzaville", "congo republic"],
	KOR: ["republic of korea", "korea south"],
	PRK: ["dprk", "korea north", "korea democratic people's republic"],
	CHN: ["prc", "people's republic of china"],
	NLD: ["holland"],
	ARE: ["uae"],
	SWZ: ["swaziland"],
	TLS: ["east timor"],
	CPV: ["cape verde"],
	MMR: ["burma"],
	VAT: ["holy see", "vatican"],
	MKD: ["macedonia"],
	FSM: ["micronesia"],
	BOL: ["bolivia"],
	IRN: ["persia"],
	SUR: ["surinam"],
	LAO: ["laos"],
	SYR: ["syria"],
	MDA: ["moldavia"],
	BRN: ["brunei"],
	SLB: ["solomon islands"],
	ESH: ["western sahara"],
	TZA: ["tanzania"],
	LKA: ["ceylon"],
};

function countryAcceptedNames(country: Country): string[] {
	return [
		country.name.common,
		country.name.official,
		...(ALIASES[country.cca3] ?? []),
	];
}

/** Loose equality: normalized guess against every accepted country name. */
export function isCorrectGuess(country: Country, guess: string): boolean {
	const normalized = normalizeName(guess);
	if (!normalized) return false;
	return countryAcceptedNames(country).some(
		(name) => normalizeName(name) === normalized,
	);
}

/** Find a country in the list matching a guess (names or aliases). */
export function findGuessMatch(
	countries: Country[],
	guess: string,
): Country | null {
	const normalized = normalizeName(guess);
	if (!normalized) return null;
	return (
		countries.find((country) =>
			countryAcceptedNames(country).some(
				(name) => normalizeName(name) === normalized,
			),
		) ?? null
	);
}

/** A guess matches any of a country's capitals. */
export function isCorrectCapital(country: Country, guess: string): boolean {
	const normalized = normalizeName(guess);
	if (!normalized) return false;
	return (country.capital ?? []).some(
		(capital) => normalizeName(capital) === normalized,
	);
}

/** Fisher–Yates shuffle (returns a new array). */
export function shuffle<T>(items: T[]): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

export const SCOPE_LABELS: Record<Scope, string> = {
	World: "Whole World",
	Africa: "Africa",
	"North America": "North America",
	"South America": "South America",
	Asia: "Asia",
	Europe: "Europe",
	Oceania: "Oceania",
};
