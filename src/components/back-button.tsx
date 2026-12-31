import { ChevronLeft } from "lucide-react";

export default function BackButton() {
	return (
		<button
			onClick={() => history.back()}
			className="btn-elegant animate-fade-in rounded-elegant opacity-0"
		>
			<ChevronLeft size={16} strokeWidth={1.5} />
			<span>Back</span>
		</button>
	);
}
