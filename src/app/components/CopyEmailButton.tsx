import { useEffect, useState } from "react";
import { t, type Language } from "../i18n";
import { CONTACT_EMAIL } from "../lib/mailto";
import { playUiClick } from "../lib/sound";

export function CopyEmailButton({
	language,
	className,
}: {
	language: Language;
	className?: string;
}) {
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		if (!copied) return;
		const timer = window.setTimeout(() => setCopied(false), 2200);
		return () => window.clearTimeout(timer);
	}, [copied]);

	const handleCopy = async () => {
		playUiClick();
		try {
			await navigator.clipboard.writeText(CONTACT_EMAIL);
			setCopied(true);
		} catch {
			// Clipboard API may be blocked in restricted contexts; ignore silently.
		}
	};

	return (
		<button
			type="button"
			onClick={handleCopy}
			className={
				className ??
				"font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground"
			}
			aria-live="polite"
		>
			{copied ? t(language, "action.copied") : t(language, "action.copyEmail")}
		</button>
	);
}
