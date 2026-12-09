import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { ProjectShowcaseView } from "../data/projects";
import { t, type Language } from "../i18n";
import { playStardewSelect, playUiClick } from "../lib/sound";

const HOLD_INSPECT_MS = 380;
const MOVE_CANCEL_PX = 10;

/**
 * Shared inspect gesture hook for showcase images: opens the blurred lightbox
 * either on double-click or on press-and-hold (~380ms) without breaking single clicks or scroll.
 */
export function useInspectGesture(onInspect: () => void) {
	const holdTimerRef = useRef<number | null>(null);
	const originRef = useRef<{ x: number; y: number } | null>(null);
	const holdTriggeredRef = useRef(false);

	const clearTimer = useCallback(() => {
		if (holdTimerRef.current !== null) {
			window.clearTimeout(holdTimerRef.current);
			holdTimerRef.current = null;
		}
		originRef.current = null;
	}, []);

	useEffect(() => clearTimer, [clearTimer]);

	return {
		onPointerDown: (e: React.PointerEvent) => {
			if (e.pointerType === "mouse" && e.button !== 0) return;
			clearTimer();
			holdTriggeredRef.current = false;
			originRef.current = { x: e.clientX, y: e.clientY };
			holdTimerRef.current = window.setTimeout(() => {
				holdTimerRef.current = null;
				holdTriggeredRef.current = true;
				playStardewSelect();
				onInspect();
			}, HOLD_INSPECT_MS);
		},
		onPointerMove: (e: React.PointerEvent) => {
			if (!originRef.current) return;
			const dx = e.clientX - originRef.current.x;
			const dy = e.clientY - originRef.current.y;
			if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) {
				clearTimer();
			}
		},
		onPointerUp: () => clearTimer(),
		onPointerCancel: () => clearTimer(),
		onPointerLeave: () => clearTimer(),
		onDoubleClick: (e: React.MouseEvent) => {
			e.stopPropagation();
			clearTimer();
			playStardewSelect();
			onInspect();
		},
		consumeHoldTrigger: () => {
			if (!holdTriggeredRef.current) return false;
			holdTriggeredRef.current = false;
			return true;
		},
	};
}

/**
 * Minimalist blurred-backdrop modal for inspecting product captures at full resolution.
 */
export function MediaLightbox({
	views,
	index,
	language,
	fallbackAppId,
	onClose,
	onSelectIndex,
}: {
	views: ProjectShowcaseView[];
	index: number | null;
	language: Language;
	fallbackAppId: string;
	onClose: () => void;
	onSelectIndex: (nextIndex: number) => void;
}) {
	const isOpen = index !== null && views.length > 0;
	const safeIndex = isOpen ? ((index % views.length) + views.length) % views.length : 0;
	const activeView = isOpen ? views[safeIndex] : null;
	const total = views.length;
	const dialogRef = useRef<HTMLDivElement>(null);
	const closeBtnRef = useRef<HTMLButtonElement>(null);
	const previousFocusRef = useRef<HTMLElement | null>(null);

	useEffect(() => {
		if (!isOpen) return;
		previousFocusRef.current =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.requestAnimationFrame(() => closeBtnRef.current?.focus());

		return () => {
			document.body.style.overflow = previousOverflow;
			const previousFocus = previousFocusRef.current;
			previousFocusRef.current = null;
			if (previousFocus?.isConnected) {
				previousFocus.focus();
			}
		};
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) return;

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				e.preventDefault();
				onClose();
			} else if (e.key === "ArrowLeft" && total > 1) {
				e.preventDefault();
				playUiClick();
				onSelectIndex((safeIndex - 1 + total) % total);
			} else if (e.key === "ArrowRight" && total > 1) {
				e.preventDefault();
				playUiClick();
				onSelectIndex((safeIndex + 1) % total);
			} else if (e.key === "Tab" && dialogRef.current) {
				const focusable = Array.from(
					dialogRef.current.querySelectorAll<HTMLElement>(
						"button:not([disabled]):not([tabindex='-1']), a[href], [tabindex]:not([tabindex='-1'])",
					),
				);
				if (focusable.length === 0) return;
				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				const active = document.activeElement;

				if (e.shiftKey) {
					if (active === first || !dialogRef.current.contains(active)) {
						e.preventDefault();
						last.focus();
					}
				} else if (active === last || !dialogRef.current.contains(active)) {
					e.preventDefault();
					first.focus();
				}
			}
		};

		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [isOpen, onClose, onSelectIndex, safeIndex, total]);

	if (!isOpen || !activeView || typeof document === "undefined") {
		return null;
	}

	const stepPrev = () => {
		playUiClick();
		onSelectIndex((safeIndex - 1 + total) % total);
	};

	const stepNext = () => {
		playUiClick();
		onSelectIndex((safeIndex + 1) % total);
	};

	return createPortal(
		<div
			ref={dialogRef}
			role="dialog"
			aria-modal="true"
			aria-label={activeView.caption[language]}
			className="cmd-backdrop-enter fixed inset-0 z-[120] flex flex-col items-center justify-center bg-background/90 p-4 backdrop-blur-md sm:p-8"
		>
			<button
				type="button"
				tabIndex={-1}
				aria-label={t(language, "projects.closeModal")}
				onClick={() => {
					playUiClick();
					onClose();
				}}
				className="absolute inset-0 cursor-default bg-transparent"
			/>
			<div className="cmd-panel-enter relative z-10 flex w-full max-w-6xl flex-col gap-3">
				<div className="flex items-center justify-between gap-4 font-mono text-[11px] text-muted">
					<span className="truncate text-foreground/90">{activeView.caption[language]}</span>
					<div className="flex shrink-0 items-center gap-2">
						{total > 1 && (
							<>
								<button
									type="button"
									onClick={stepPrev}
									aria-label={t(language, "projects.previous")}
									className="tactile inline-flex h-11 w-11 items-center justify-center rounded-md border border-foreground/15 bg-background/60 text-foreground transition-colors hover:border-foreground/40"
								>
									←
								</button>
								<span className="min-w-[3.2rem] text-center tabular-nums text-foreground/80">
									{safeIndex + 1} / {total}
								</span>
								<button
									type="button"
									onClick={stepNext}
									aria-label={t(language, "projects.next")}
									className="tactile inline-flex h-11 w-11 items-center justify-center rounded-md border border-foreground/15 bg-background/60 text-foreground transition-colors hover:border-foreground/40"
								>
									→
								</button>
							</>
						)}
						<button
							ref={closeBtnRef}
							type="button"
							onClick={() => {
								playUiClick();
								onClose();
							}}
							aria-label={t(language, "projects.closeModal")}
							className="tactile inline-flex h-11 w-11 items-center justify-center rounded-md border border-foreground/15 bg-background/60 text-sm text-foreground transition-colors hover:border-foreground/40"
						>
							×
						</button>
					</div>
				</div>

				<div className="overflow-hidden rounded-xl border border-foreground/15 bg-[#0c1018] shadow-[0_32px_90px_-15px_rgba(0,0,0,0.8)]">
					<div
						className={
							(activeView.theme ?? "dark") === "light"
								? "flex items-center gap-2 border-b border-black/10 bg-neutral-100/95 px-3 py-1.5"
								: "flex items-center gap-2 border-b border-white/10 bg-[#14171f] px-3 py-1.5"
						}
					>
						<span
							className={
								(activeView.theme ?? "dark") === "light"
									? "max-w-full truncate font-mono text-[10px] leading-none text-neutral-500"
									: "max-w-full truncate font-mono text-[10px] leading-none text-neutral-400"
							}
						>
							{(activeView.url ?? `${fallbackAppId}.app`).replace(/^https?:\/\//, "").replace(/\/+$/, "")}
						</span>
					</div>
					<div className="flex max-h-[78vh] items-center justify-center bg-[#080b12]">
						<img
							src={activeView.src}
							alt={activeView.alt[language]}
							decoding="async"
							className="mx-auto block max-h-[78vh] w-full object-contain outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
						/>
					</div>
				</div>
			</div>
		</div>,
		document.body,
	);
}
