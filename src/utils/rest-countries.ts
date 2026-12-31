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

async function fetchPage(offset: number): Promise<V5Response> {
	const apiKey = env.RESTCOUNTRIES_API_KEY;

	const response = await fetch(
		`${BASE_URL}?limit=${PAGE_SIZE}&offset=${offset}&response_fields=${RESPONSE_FIELDS}`,
		{ headers: { Authorization: `Bearer ${apiKey}` } },
	);

	const data = (await response.json()) as V5Response;

	if (!response.ok) {
		const message =
			data.errors?.map((error) => error.message).join("; ") ??
			`API error ${response.status}`;
		throw new Error(`REST Countries API error: ${message}`);
	}

	return data;
}

async function fetchAllCountries(): Promise<Country[]> {
	const countries: Country[] = [];
	let offset = 0;
	let more = true;

	while (more) {
		const page = await fetchPage(offset);

		for (const record of page.data?.objects ?? []) {
			countries.push(toCountry(record));
		}

		more = page.data?.meta?.more === true;
		offset += PAGE_SIZE;
	}

	return countries.sort((a, b) => a.name.common.localeCompare(b.name.common));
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
	const countries = await loadCountries();
	const code = countryCode.toUpperCase();
	return (
		countries.find(
			(country) => country.cca2 === code || country.cca3 === code,
		) ?? null
	);
}

export async function getBorderCountries(
	borderCodes: string,
): Promise<Country[]> {
	const countries = await loadCountries();
	const codes = new Set(
		borderCodes
			.split(",")
			.map((code) => code.trim().toUpperCase())
			.filter(Boolean),
	);

	return countries.filter(
		(country) => codes.has(country.cca3) || codes.has(country.cca2),
	);
}
