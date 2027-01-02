import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { voidReact } from "@void/react/plugin";
import { defineConfig, lazyPlugins } from "vite-plus";
import { voidPlugin } from "void";

export default defineConfig({
	resolve: {
		alias: {
			"@": path.resolve(import.meta.dirname, "src"),
		},
	},
	staged: {
		"*": "vp check --fix",
	},
	lint: {
		rules: {
			"vite-plus/prefer-vite-plus-imports": "error",
			"vite-plus/vitest-matcher-types": "error",
		},
		jsPlugins: [
			{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
		],
		options: { typeAware: true, typeCheck: true },
	},
	fmt: {
		useTabs: true,
		tabWidth: 4,
		printWidth: 80,
		experimentalSortImports: {
			newlinesBetween: false,
		},
		experimentalTailwindcss: {},
		ignorePatterns: [],
	},
	plugins: lazyPlugins(() => [voidPlugin(), voidReact(), tailwindcss()]),
});
