import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import type { Country } from "@/types";
import { getAllCountries } from "@/utils/rest-countries";

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async () => {
	let countries: Country[] = [];

	try {
		countries = await getAllCountries();
	} catch {
		// Silently handle error
	}

	return { countries };
});

export const head = defineHead(() => ({
	title: "Atlas — Explore the World",
	titleTemplate: "",
}));
