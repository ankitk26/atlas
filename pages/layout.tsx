import "@fontsource-variable/outfit";
import "@/styles/global.css";
import Header from "@/components/header";
import MobileNav from "@/components/mobile-nav";
import CountryProvider from "@/provider/country-provider";
import ThemeProvider from "@/provider/theme-provider";

interface Props {
	children: React.ReactNode;
}

export default function Layout({ children }: Props) {
	return (
		<ThemeProvider>
			<CountryProvider>
				<Header />
				<main className="pb-32 md:pb-20">{children}</main>
				<MobileNav />
			</CountryProvider>
		</ThemeProvider>
	);
}
