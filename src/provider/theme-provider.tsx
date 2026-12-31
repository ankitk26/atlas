import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ContextProps {
	theme: Theme;
	setTheme: (theme: Theme) => void;
	toggleTheme: () => void;
}

const ThemeContext = createContext({} as ContextProps);

function applyTheme(theme: Theme) {
	document.documentElement.classList.toggle("dark", theme === "dark");
	localStorage.setItem("theme", theme);
}

interface ProviderProps {
	children: React.ReactNode;
}

export default function ThemeProvider({ children }: ProviderProps) {
	const [theme, setThemeState] = useState<Theme>("light");

	useEffect(() => {
		// The head script has already applied the stored or system theme.
		setThemeState(
			document.documentElement.classList.contains("dark")
				? "dark"
				: "light",
		);
	}, []);

	const setTheme = (next: Theme) => {
		setThemeState(next);
		applyTheme(next);
	};

	const toggleTheme = () => {
		setTheme(theme === "dark" ? "light" : "dark");
	};

	return (
		<ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
			{children}
		</ThemeContext.Provider>
	);
}

export const useTheme = () => useContext(ThemeContext);
