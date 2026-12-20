import { useEffect, useId, useRef } from "react";
import { t, type Language } from "../i18n";
import { playUiClick } from "../lib/sound";
import { ContactOptions } from "./ContactOptions";

export function ContactDialog({
	open,
	onClose,
	language,
}: {
	open: boolean;
	onClose: () => void;
	language: Language;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const closeBtnRef = useRef<HTMLButtonElement>(null);
	const previousFocusRef = useRef<HTMLElement | null>(null);
	const titleId = useId();

	useEffect(() => {
		if (!open) return;
		const dialog = dialogRef.current;
		if (!dialog) return;

		const previousFocus =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;
		previousFocusRef.current = previousFocus;
		if (!dialog.open && typeof dialog.showModal === "function") {
			dialog.showModal();
		}
		closeBtnRef.current?.focus();

		return () => {
			if (dialog.open && typeof dialog.close === "function") {
				dialog.close();
			}
			const restoreTarget = previousFocusRef.current;
			previousFocusRef.current = null;
			if (restoreTarget?.isConnected) {
				restoreTarget.focus();
			}
		};
	}, [open]);

	if (!open) return null;

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					onClose();
				}
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) {
					playUiClick();
					onClose();
				}
			}}
			className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-border bg-popover p-5 text-popover-foreground shadow-[0_24px_70px_-16px_rgba(0,0,0,0.45)] backdrop:bg-black/55 dark:shadow-[0_32px_90px_-12px_rgba(0,0,0,0.85)] sm:p-6"
		>
			<div className="mb-4 flex items-center justify-between gap-4">
				<h2 id={titleId} className="font-sans text-xl font-medium tracking-tight text-foreground">
					{t(language, "nav.contact")}
				</h2>
				<button
					ref={closeBtnRef}
					type="button"
					onClick={() => {
						playUiClick();
						onClose();
					}}
					aria-label={t(language, "cmd.close")}
					className="tactile inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border font-mono text-xs text-muted transition-colors hover:border-foreground/40 hover:text-foreground"
				>
					{t(language, "cmd.close")}
				</button>
			</div>
			<ContactOptions language={language} />
		</dialog>
	);
}
