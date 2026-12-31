import { defineConfig } from "void/config";

export default defineConfig({
	cloudflare: {
		name: "atlas",
		workers_dev: true,
		preview_urls: true,
		routes: [],
	},
	head: {
		title: "Atlas — Explore the World",
		titleTemplate: "%s | Atlas",
		htmlAttrs: { lang: "en" },
		bodyAttrs: {
			class: "bg-background text-foreground min-h-screen font-body",
		},
		link: [{ rel: "icon", href: "/favicon.ico" }],
		meta: [
			{ charset: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				name: "description",
				content:
					"Discover countries, cultures, and continents. A curated collection of nations from every corner of the globe.",
			},
		],
		// Runs before React hydrates to prevent theme flash.
		script: [{ src: "/theme-script.js" }],
	},
});
