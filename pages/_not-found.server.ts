import { defineHead } from "void/handler";
import type { ErrorPageProps } from "void/pages";

export const head = defineHead<ErrorPageProps>(() => ({
	title: "Page not found",
}));
