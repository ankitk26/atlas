import { useCountries } from "@/provider/country-provider";
import { SCOPE_LABELS, SCOPES } from "@/utils/quiz";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./ui/select";

const regions = [
	{ value: "All", label: "All Regions" },
	...SCOPES.filter((scope) => scope !== "World").map((scope) => ({
		value: scope,
		label: SCOPE_LABELS[scope],
	})),
];

export default function FilterCountry() {
	const { region, setRegion } = useCountries();

	return (
		<div className="w-full sm:max-w-[200px]">
			<Select
				value={region}
				onValueChange={(val) => setRegion(val || "All")}
			>
				<SelectTrigger>
					<SelectValue placeholder="Filter by region" />
				</SelectTrigger>
				<SelectContent>
					<SelectGroup>
						{regions.map((r) => (
							<SelectItem key={r.value} value={r.value}>
								{r.label}
							</SelectItem>
						))}
					</SelectGroup>
				</SelectContent>
			</Select>
		</div>
	);
}
