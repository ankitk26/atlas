import type { QueryClient } from "@tanstack/react-query";
import { fetch } from "void/client";

const DAY = 24 * 60 * 60 * 1000;

export const countriesKey = ["countries"] as const;

export const countryKey = (code: string) => ["country", code] as const;

export function fetchCountries() {
	return fetch("/api/countries");
}

export function fetchCountry(code: string) {
	return fetch("/api/countries/[code]", { params: { code } });
}

/** Start loading a country page before the visitor clicks the link. */
export function prefetchCountry(queryClient: QueryClient, code: string) {
	void queryClient.prefetchQuery({
		queryKey: countryKey(code),
		queryFn: () => fetchCountry(code),
		staleTime: DAY,
	});
}
