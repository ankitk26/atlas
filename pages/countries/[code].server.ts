import { HTTPException } from "hono/http-exception";
import { defineHandler, defineHead } from "void/handler";
import type { PageParams } from "void/routes";
import type { Country } from "@/types";
import { getBorderCountries, getCountryByCode } from "@/utils/rest-countries";

export interface Props {
	country: Country;
	borderCountries: Country[];
}

export const loader = defineHandler<Props>(async (c) => {
	const { code } = c.req.param() as PageParams<"/countries/[code]">;

	try {
		const country = await getCountryByCode(code);

		if (!country) {
			throw new HTTPException(404, { message: "Country not found" });
		}

		let borderCountries: Country[] = [];

		if (country.borders && country.borders.length > 0) {
			try {
				borderCountries = await getBorderCountries(
					country.borders.join(","),
				);
			} catch {
				// Silently handle error
			}
		}

		return { country, borderCountries };
	} catch (error) {
		// Surface API failures as a not-found page, like before.
		if (error instanceof HTTPException) {
			throw error;
		}

		throw new HTTPException(404, { message: "Country not found" });
	}
});

export const head = defineHead<Props>((_, props) => ({
	title: props.country.name.common,
}));
