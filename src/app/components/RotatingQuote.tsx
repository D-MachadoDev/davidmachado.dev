import { useEffect, useState } from "react";
import { HERO_QUOTES } from "../data/quotes";
import type { Language } from "../i18n";
import { playUiClick } from "../lib/sound";

const ROTATION_MS = 15_000;

function pickRandomIndex(length: number, exclude?: number): number {
	if (length <= 1) return 0;
	let next = Math.floor(Math.random() * length);
	if (exclude !== undefined && next === exclude) {
		next = (next + 1 + Math.floor(Math.random() * (length - 1))) % length;
	}
	return next;
}

/**
 * Quiet editorial quote block replacing status badges in Pond.
 * Uses a locked box height so changing quote lengths never shift the footer below,
 * picks a random quote after mount (preserving SSR hydration), rotates every 15s,
 * pauses on hover, and advances randomly on click.
 */
export function RotatingQuote({ language }: { language: Language }) {
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);

	useEffect(() => {
		setIndex(pickRandomIndex(HERO_QUOTES.length));
	}, []);

	useEffect(() => {
		if (paused || HERO_QUOTES.length <= 1) return;
		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

		const timer = window.setInterval(() => {
			if (!document.hidden) {
				setIndex((prev) => pickRandomIndex(HERO_QUOTES.length, prev));
			}
		}, ROTATION_MS);

		return () => window.clearInterval(timer);
	}, [paused]);

	const active = HERO_QUOTES[index] ?? HERO_QUOTES[0];
	if (!active) return null;

	const attribution = active.author
		? active.source
			? `${active.author} · ${active.source}`
			: active.author
		: null;

	return (
		<figure
			aria-live="polite"
			onMouseEnter={() => setPaused(true)}
			onMouseLeave={() => setPaused(false)}
			className="mt-4 flex min-h-[76px] max-w-lg items-center border-l border-accent/45 pl-3.5 sm:mt-5 sm:min-h-[82px]"
		>
			<button
				type="button"
				onClick={() => {
					playUiClick();
					setIndex((prev) => pickRandomIndex(HERO_QUOTES.length, prev));
				}}
				className="group block w-full cursor-pointer text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent"
			>
				<div key={active.id} className="page-enter">
					<blockquote className="text-pretty font-editorial text-[17px] italic leading-snug text-foreground/85 transition-colors duration-150 group-hover:text-foreground sm:text-[18px]">
						“{active.text[language]}”
					</blockquote>
					{attribution && (
						<figcaption className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							— {attribution}
						</figcaption>
					)}
				</div>
			</button>
		</figure>
	);
}
