import { defineHandler } from "void";
import type { Country } from "@/types";
import { getBorderCountries, getCountryByCode } from "@/utils/rest-countries";

export const GET = defineHandler(async (c) => {
	const { code } = c.req.param();

	let country: Country | null = null;
	let borderCountries: Country[] = [];

	try {
		country = await getCountryByCode(code);
	} catch {
		// Original behavior: an API failure shows the not-found state.
	}

	if (country?.borders && country.borders.length > 0) {
		try {
			borderCountries = await getBorderCountries(country);
		} catch {
			// Silently handle error
		}
	}

	return { country, borderCountries };
});
