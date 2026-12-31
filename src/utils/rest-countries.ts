import { env } from "void/env";
import type { Country, V5Country, V5Response } from "@/types";

const BASE_URL = "https://api.restcountries.com/countries/v5";
const PAGE_SIZE = 100; // Free-plan maximum; v5 pages alphabetically by common name.
const CACHE_TTL = 24 * 60 * 60 * 1000;

const RESPONSE_FIELDS = [
	"names.common",
	"names.official",
	"codes.alpha_2",
	"codes.alpha_3",
	"capitals",
	"region",
	"subregion",
	"population",
	"flag.url_svg",
	"borders",
	"currencies",
	"languages",
	"tlds",
].join(",");

let cache: { countries: Country[]; fetchedAt: number } | null = null;
let loading: Promise<Country[]> | null = null;

function toCountry(record: V5Country): Country {
	const currencies: Country["currencies"] = {};
	for (const currency of record.currencies ?? []) {
		if (currency.code) {
			currencies[currency.code] = {
				name: currency.name ?? currency.code,
				symbol: currency.symbol,
			};
		}
	}

	const languages: Country["languages"] = {};
	for (const language of record.languages ?? []) {
		if (language.name) {
			languages[language.name] = language.name;
		}
	}

	return {
		name: {
			common: record.names?.common ?? "",
			official: record.names?.official ?? "",
		},
		cca2: record.codes?.alpha_2 ?? "",
		cca3: record.codes?.alpha_3 ?? "",
		capital: (record.capitals ?? [])
			.map((capital) => capital.name)
			.filter((name): name is string => Boolean(name)),
		region: record.region ?? "",
		subregion: record.subregion,
		population: record.population ?? 0,
		flags: { svg: record.flag?.url_svg ?? "" },
		borders: record.borders,
		currencies: Object.keys(currencies).length > 0 ? currencies : undefined,
		languages: Object.keys(languages).length > 0 ? languages : undefined,
		tld: record.tlds,
	};
}

async function fetchJson(path: string): Promise<V5Response> {
	const apiKey = env.RESTCOUNTRIES_API_KEY;

	const response = await fetch(`${BASE_URL}${path}`, {
		headers: { Authorization: `Bearer ${apiKey}` },
	});

	const data = (await response.json()) as V5Response;

	if (!response.ok) {
		const message =
			data.errors?.map((error) => error.message).join("; ") ??
			`API error ${response.status}`;
		throw new Error(`REST Countries API error: ${message}`);
	}

	return data;
}

/** A fetch that is expected to return at most one record. */
async function fetchSingle(path: string): Promise<Country | null> {
	const response = await fetchJson(path);
	const record = response.data?.objects?.[0];
	return record ? toCountry(record) : null;
}

async function fetchAllCountries(): Promise<Country[]> {
	// First page tells us the total; the rest load in parallel.
	const first = await fetchJson(`?limit=${PAGE_SIZE}&offset=0`);
	const records: V5Country[] = [...(first.data?.objects ?? [])];

	const total = first.data?.meta?.total ?? records.length;
	const remainingPages = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);

	const rest = await Promise.all(
		Array.from({ length: remainingPages }, (_, index) =>
			fetchJson(`?limit=${PAGE_SIZE}&offset=${(index + 1) * PAGE_SIZE}`),
		),
	);

	for (const page of rest) {
		records.push(...(page.data?.objects ?? []));
	}

	return records
		.map(toCountry)
		.sort((a, b) => a.name.common.localeCompare(b.name.common));
}

/** The full country list when it is already cached (or loading); null when cold. */
function warmList(): Promise<Country[]> | null {
	if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
		return Promise.resolve(cache.countries);
	}

	return loading;
}

async function loadCountries(): Promise<Country[]> {
	if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
		return cache.countries;
	}

	if (!loading) {
		loading = fetchAllCountries().then(
			(countries) => {
				cache = { countries, fetchedAt: Date.now() };
				loading = null;
				return countries;
			},
			(error) => {
				loading = null;
				throw error;
			},
		);
	}

	return loading;
}

export async function getAllCountries(): Promise<Country[]> {
	return loadCountries();
}

export async function getCountryByCode(
	countryCode: string,
): Promise<Country | null> {
	const code = countryCode.toUpperCase();

	// Reuse the cached list when it is available so home -> detail needs no API call.
	const warm = warmList();
	if (warm) {
		const countries = await warm;
		return (
			countries.find(
				(country) => country.cca2 === code || country.cca3 === code,
			) ?? null
		);
	}

	// Cold start: one direct lookup instead of loading the whole list.
	const path =
		code.length === 2
			? `/codes.alpha_2/${encodeURIComponent(code)}`
			: `/codes.alpha_3/${encodeURIComponent(code)}`;

	try {
		return await fetchSingle(path);
	} catch (error) {
		if (error instanceof Error && /404|not found/i.test(error.message)) {
			return null;
		}
		throw error;
	}
}

export async function getBorderCountries(country: Country): Promise<Country[]> {
	if (!country.borders || country.borders.length === 0) {
		return [];
	}

	const warm = warmList();
	if (warm) {
		const countries = await warm;
		const codes = new Set(
			country.borders.map((code) => code.toUpperCase()),
		);

		return countries.filter(
			(border) => codes.has(border.cca3) || codes.has(border.cca2),
		);
	}

	// Cold start: the API's reverse lookup returns every country that borders this one.
	const response = await fetchJson(
		`/borders/${encodeURIComponent(country.cca3)}?response_fields=${RESPONSE_FIELDS}`,
	);

	return (response.data?.objects ?? [])
		.map(toCountry)
		.sort((a, b) => a.name.common.localeCompare(b.name.common));
}
