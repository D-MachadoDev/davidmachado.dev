import { useCallback, useState } from "react";
import type { Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";
import { MediaLightbox } from "./MediaLightbox";
import { resolveViewChromeLabel, WindowChrome } from "./ProjectShowcase";

export function AccordionPeekShowcase({ project, language }: { project: Project; language: Language }) {
	const views = (project.showcase ?? []).slice(0, 6);
	const [activeIndex, setActiveIndex] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const closeLightbox = useCallback(() => setLightboxIndex(null), []);
	if (views.length < 2) return null;

	const view = views[activeIndex];
	return (
		<div className="mt-6 max-w-4xl">
			<figure>
				<div className="overflow-hidden border border-border">
					<WindowChrome label={resolveViewChromeLabel(view, language)} theme={view.theme ?? "dark"} language={language} />
					<button
						type="button"
						className="block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-[#111317] focus-visible:-outline-offset-4"
						aria-label={view.caption[language]}
						onClick={() => {
							playStardewSelect();
							setLightboxIndex(activeIndex);
						}}
					>
						<img key={view.src} src={view.src} alt={view.alt[language]} loading="lazy" decoding="async" data-slide={direction < 0 ? "back" : "forward"} className="case-still block h-full w-full object-contain" />
					</button>
				</div>
				<figcaption className="flex items-center justify-between gap-3 border-b border-border text-sm text-muted">
					<span className="py-3">{view.caption[language]}</span>
					<div className="flex shrink-0 items-center gap-2">
						<button type="button" className="size-11 text-foreground" aria-label={t(language, "projects.previous")} onClick={() => { setDirection(-1); setActiveIndex((index) => (index - 1 + views.length) % views.length); }}>←</button>
						<span className="font-mono text-xs tabular-nums">{activeIndex + 1}/{views.length}</span>
						<button type="button" className="size-11 text-foreground" aria-label={t(language, "projects.next")} onClick={() => { setDirection(1); setActiveIndex((index) => (index + 1) % views.length); }}>→</button>
					</div>
				</figcaption>
			</figure>
			<MediaLightbox
				views={views}
				index={lightboxIndex}
				language={language}
				onClose={closeLightbox}
				onSelectIndex={setLightboxIndex}
			/>
		</div>
	);
}
