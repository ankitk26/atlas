import { defineHandler } from "void";
import { getAllCountries } from "@/utils/rest-countries";

export const GET = defineHandler(async () => {
	try {
		return await getAllCountries();
	} catch {
		// Original behavior: an API failure shows the empty state.
		return [];
	}
});
