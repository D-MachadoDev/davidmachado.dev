import { useEffect, useState } from "react";
import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { CONTACT_EMAIL } from "../lib/mailto";
import { playStardewChime, playUiClick } from "../lib/sound";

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
		try {
			await navigator.clipboard.writeText(CONTACT_EMAIL);
			setCopied(true);
			playStardewChime();
			trackEvent("copy_email");
		} catch {
			playUiClick();
			// Clipboard API may be blocked in restricted contexts; ignore silently.
		}
	};

	return (
		<button
			type="button"
			onClick={handleCopy}
			className={
				className ??
				"tactile inline-flex items-center gap-1 font-mono text-[11px] lowercase text-muted transition-colors hover:text-foreground"
			}
			aria-live="polite"
		>
			{copied ? (
				<span className="copy-check-in inline-flex items-center gap-1 text-emerald-500 dark:text-emerald-400">
					<svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true">
						<path
							d="M2.5 6.2 4.9 8.6 9.6 3.5"
							stroke="currentColor"
							strokeWidth="1.6"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<span>{t(language, "action.copied")}</span>
				</span>
			) : (
				t(language, "action.copyEmail")
			)}
		</button>
	);
}
