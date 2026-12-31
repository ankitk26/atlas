import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

const DAY = 24 * 60 * 60 * 1000;

interface ProviderProps {
	children: React.ReactNode;
}

export default function QueryProvider({ children }: ProviderProps) {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						// Country data changes rarely; keep it cached for a day.
						staleTime: DAY,
						gcTime: DAY,
						retry: 1,
						refetchOnWindowFocus: false,
					},
				},
			}),
	);

	return (
		<QueryClientProvider client={queryClient}>
			{children}
		</QueryClientProvider>
	);
}
