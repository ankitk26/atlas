import { HTTPException } from "hono/http-exception";
import { defineHandler, defineHead } from "void/handler";
import type { PageParams } from "void/routes";
import type { Country } from "@/types";
import {
	getAllCountries,
	getBorderCountries,
	getCountryByCode,
} from "@/utils/rest-countries";

export interface Props {
	country: Country;
	borderCountries: Country[];
}

export const prerender = true;

export async function getPrerenderPaths(): Promise<
	PageParams<"/countries/[code]">[]
> {
	return getAllCountries().map((country) => ({ code: country.cca2 }));
}

export const loader = defineHandler<Props>(async (c) => {
	const { code } = c.req.param() as PageParams<"/countries/[code]">;

	const country = getCountryByCode(code);

	if (!country) {
		throw new HTTPException(404, { message: "Country not found" });
	}

	return { country, borderCountries: getBorderCountries(country) };
});

export const head = defineHead<Props>((_, props) => ({
	title: props.country.name.common,
}));
