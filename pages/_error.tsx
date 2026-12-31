import { Link } from "@void/react";
import type { ErrorPageProps } from "@void/react";

export default function ErrorPage({ error }: ErrorPageProps) {
	return (
		<div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
			<span className="text-label mb-4">Error</span>
			<h1 className="text-display font-display mb-6 text-6xl md:text-8xl">
				{error.status}
			</h1>
			<p className="text-muted mb-8 max-w-md text-lg font-light">
				{error.message}
			</p>
			<Link href="/" className="btn-elegant rounded-elegant">
				Return home
			</Link>
		</div>
	);
}
