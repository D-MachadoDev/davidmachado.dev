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
		<span className={className}>
			{parts[0]}
			<span className="text-accent" aria-hidden="true">
				♥
			</span>
			{parts[1]}
		</span>
	);
}
