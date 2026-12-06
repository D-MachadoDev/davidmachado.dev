import { t, type Language } from "../i18n";

export function BuiltWithLine({
	language,
	className = "text-[10px] text-muted/80",
}: {
	language: Language;
	className?: string;
}) {
	const text = t(language, "contact.builtWith");
	const parts = text.split("♥");

	if (parts.length !== 2) {
		return <span className={className}>{text}</span>;
	}

	return (
		<span className={`inline-flex items-center gap-1 ${className}`}>
			<span>{parts[0].trimEnd()}</span>
			<svg
				viewBox="0 0 24 24"
				fill="currentColor"
				aria-hidden="true"
				className="h-3 w-3 shrink-0 text-accent"
			>
				<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
			</svg>
			{parts[1].trimStart() ? <span>{parts[1].trimStart()}</span> : null}
		</span>
	);
}
