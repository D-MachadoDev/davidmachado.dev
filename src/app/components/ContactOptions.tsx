import { t, type Language } from "../i18n";
import { trackEvent } from "../lib/analytics";
import { CONTACT_EMAIL, CONTACT_MAILTO, GMAIL_COMPOSE_URL } from "../lib/mailto";
import { playStardewSelect } from "../lib/sound";
import { CopyEmailButton } from "./CopyEmailButton";

export function ContactOptions({
	language,
	compact = false,
}: {
	language: Language;
	compact?: boolean;
}) {
	return (
		<div className={compact ? "flex flex-col gap-3" : "flex flex-col gap-4"}>
			<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-foreground/[0.03] px-3 py-2.5">
				<span className="select-all break-all font-mono text-sm text-foreground">
					{CONTACT_EMAIL}
				</span>
				<CopyEmailButton
					language={language}
					className="tactile inline-flex min-h-[44px] items-center gap-1 px-1 font-mono text-xs lowercase text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-accent sm:min-h-8"
				/>
			</div>
			<div className="flex flex-wrap items-center gap-2.5">
				<a
					href={GMAIL_COMPOSE_URL}
					target="_blank"
					rel="noopener noreferrer"
					onClick={() => {
						playStardewSelect();
						trackEvent("email_open", { source: "contact_dialog_gmail" });
					}}
					className="tactile inline-flex min-h-[44px] items-center justify-center rounded-md bg-foreground px-4 font-mono text-xs text-background transition-opacity hover:opacity-90"
				>
					{t(language, "contact.openGmail")}
				</a>
				<a
					href={CONTACT_MAILTO}
					onClick={() => {
						playStardewSelect();
						trackEvent("email_open", { source: "contact_dialog_mailto" });
					}}
					className="tactile inline-flex min-h-[44px] items-center justify-center rounded-md border border-border px-4 font-mono text-xs text-foreground transition-colors hover:border-foreground/40"
				>
					{t(language, "contact.openEmailApp")}
				</a>
			</div>
		</div>
	);
}
