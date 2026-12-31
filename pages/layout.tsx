import "@fontsource-variable/outfit";
import "@fontsource-variable/playfair-display";
import "@/styles/global.css";
import Header from "@/components/header";
import CountryProvider from "@/provider/country-provider";
import QueryProvider from "@/provider/query-provider";
import ThemeProvider from "@/provider/theme-provider";

interface Props {
	children: React.ReactNode;
}

export default function Layout({ children }: Props) {
	return (
		<ThemeProvider>
			<CountryProvider>
				<QueryProvider>
					<Header />
					<main className="pb-20">{children}</main>
				</QueryProvider>
			</CountryProvider>
		</ThemeProvider>
	);
}
