import { useCallback, useState } from "react";
import type { Project } from "../data/projects";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";
import { MediaLightbox } from "./MediaLightbox";
import { resolveViewChromeLabel, StageImage, WindowChrome } from "./ProjectShowcase";

export function AccordionPeekShowcase({ project, language }: { project: Project; language: Language }) {
	const views = (project.showcase ?? []).slice(0, 6);
	const [activeIndex, setActiveIndex] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const closeLightbox = useCallback(() => setLightboxIndex(null), []);
	if (views.length < 2) return null;

	const view = views[activeIndex];
	const select = (next: number) => {
		setDirection(next < activeIndex ? -1 : 1);
		setActiveIndex((next + views.length) % views.length);
	};

	return (
		<div className="mt-6 max-w-4xl">
			<figure>
				<div className="overflow-hidden border border-border">
					<WindowChrome label={resolveViewChromeLabel(view, language)} theme={view.theme ?? "dark"} language={language} />
					<button
						type="button"
						className="block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-[#111317] focus-visible:-outline-offset-4"
						aria-label={`${t(language, "projects.openFullView")}: ${view.caption[language]}`}
						onClick={() => {
							playStardewSelect();
							setLightboxIndex(activeIndex);
						}}
					>
						<StageImage
							key={`${project.id}-${view.src}-${activeIndex}`}
							src={view.src}
							alt={view.alt[language]}
							loading="lazy"
							fallbackLabel={t(language, "projects.imageUnavailable")}
							wrapperClassName="h-full w-full"
							className="case-still block h-full w-full object-contain"
						/>
					</button>
				</div>
				<figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-border text-sm text-muted">
					<span className="py-3">{view.caption[language]}</span>
					<div className="flex shrink-0 items-center gap-1.5">
						<button type="button" className="inline-flex size-11 items-center justify-center text-foreground hover:text-accent" aria-label={t(language, "projects.previous")} onClick={() => select(activeIndex - 1)}>←</button>
						<span className="min-w-[2.5rem] text-center font-mono text-xs tabular-nums" data-slide={direction < 0 ? "back" : "forward"}>{activeIndex + 1} / {views.length}</span>
						<button type="button" className="inline-flex size-11 items-center justify-center text-foreground hover:text-accent" aria-label={t(language, "projects.next")} onClick={() => select(activeIndex + 1)}>→</button>
					</div>
				</figcaption>
			</figure>
			<fieldset className="mt-3 flex flex-wrap gap-2 border-0 p-0" aria-label={t(language, "projects.liveViews")}>
				{views.map((entry, idx) => (
					<button
						key={`${project.id}-dot-${entry.src}-${idx}`}
						type="button"
						aria-pressed={idx === activeIndex}
						onClick={() => select(idx)}
						className={`min-h-11 rounded-md border px-3 font-mono text-xs transition-colors ${
							idx === activeIndex
								? "border-foreground bg-foreground text-background"
								: "border-border text-muted hover:border-foreground/40 hover:text-foreground"
						}`}
					>
						{idx + 1}
					</button>
				))}
			</fieldset>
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
