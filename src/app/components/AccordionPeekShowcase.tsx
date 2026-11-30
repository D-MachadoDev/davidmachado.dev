import { useState } from "react";
import type { Project, ProjectShowcaseView } from "../data/projects";
import type { Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";
import { MeshStageBackdrop, StageImage, WindowChrome } from "./ProjectShowcase";

function shortSurfaceLabel(view: ProjectShowcaseView, fallbackId: string, index: number): string {
	if (!view.url) return `${fallbackId} · ${String(index + 1).padStart(2, "0")}`;
	const cleaned = view.url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
	const slashIndex = cleaned.indexOf("/");
	if (slashIndex !== -1 && slashIndex < cleaned.length - 1) {
		return cleaned.slice(slashIndex + 1).replace(/^\//, "");
	}
	return cleaned.split(".")[0] || `${fallbackId} ${index + 1}`;
}

/**
 * Interactive Accordion Peek Gallery (desktop) + horizontal snap strip (mobile).
 * Expands the active surface panel while keeping neighboring screens partially visible
 * as clickable vertical peek slices with rotated surface labels.
 */
export function AccordionPeekShowcase({
	project,
	language,
}: {
	project: Project;
	language: Language;
}) {
	const views = (project.showcase ?? []).slice(0, 6);
	const [activeIndex, setActiveIndex] = useState(0);
	const [zoomed, setZoomed] = useState(false);

	if (views.length < 2) return null;

	const safeIndex = Math.min(activeIndex, views.length - 1);
	const activeView = views[safeIndex];

	return (
		<div className="mt-6">
			<div className="mb-3 flex items-center justify-between gap-4 font-mono text-[10px] text-muted">
				<span className="truncate">{activeView.caption[language]}</span>
				<div className="flex shrink-0 items-center gap-2.5">
					<button
						type="button"
						onClick={() => {
							playStardewSelect();
							setZoomed((z) => !z);
						}}
						aria-pressed={zoomed}
						title={zoomed ? "Reset zoom" : "Zoom into view"}
						className={`tactile hidden h-6 items-center gap-1 rounded border px-2 font-mono text-[9px] transition-colors md:inline-flex ${
							zoomed
								? "border-accent/55 bg-accent/15 text-accent"
								: "border-foreground/15 text-muted hover:border-foreground/35 hover:text-foreground"
						}`}
					>
						<span>{zoomed ? "1.3×" : "1×"}</span>
					</button>
					<span className="tabular-nums tracking-[0.16em] text-foreground/80">
						{safeIndex + 1} / {views.length}
					</span>
				</div>
			</div>

			{/* Desktop Accordion Expanding Peek Strip */}
			<div className="hidden h-[400px] gap-2.5 md:flex lg:h-[470px]">
				{views.map((view, idx) => {
					const active = idx === safeIndex;
					const stripLabel = shortSurfaceLabel(view, project.id, idx);
					const baseScale = view.focalScale ?? 1;
					const effectiveScale =
						active && zoomed ? baseScale * 1.24 : baseScale > 1 ? baseScale : undefined;

					return (
						<button
							key={view.src}
							type="button"
							aria-pressed={active}
							aria-label={`${stripLabel} — ${view.caption[language]}`}
							onClick={() => {
								if (!active) {
									playStardewSelect();
									setActiveIndex(idx);
									setZoomed(false);
								}
							}}
							className={`group/slice relative flex min-w-0 overflow-hidden rounded-xl border text-left transition-[flex-grow,border-color,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
								active
									? "flex-[7.2] cursor-default border-foreground/20 bg-[#080b12] shadow-[0_24px_65px_-16px_rgba(0,0,0,0.65)]"
									: "flex-[0.58] cursor-pointer border-foreground/10 bg-[#0b0e16] opacity-75 hover:flex-[0.85] hover:border-foreground/30 hover:opacity-100"
							}`}
						>
							<MeshStageBackdrop accent={project.accent} />

							<div className="relative flex h-full w-full flex-col overflow-hidden">
								<WindowChrome
									url={view.url ?? `${project.id}.app`}
									theme={view.theme ?? "dark"}
								/>
								<div className="relative flex-1 overflow-hidden">
									<StageImage
										src={view.src}
										alt={view.alt[language]}
										loading={idx < 3 ? "eager" : "lazy"}
										focalPoint={view.focalPoint}
										focalScale={effectiveScale}
										wrapperClassName="h-full w-full"
										className={`h-full w-full object-cover object-top transition-transform duration-500 ease-out ${
											active ? "scale-100" : "scale-105 group-hover/slice:scale-100"
										}`}
									/>
									{!active && (
										<div
											aria-hidden="true"
											className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25 transition-opacity duration-300 group-hover/slice:opacity-80"
										/>
									)}
								</div>
							</div>

							{!active && (
								<span
									aria-hidden="true"
									className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.14em] text-white/85 drop-shadow [writing-mode:vertical-rl] rotate-180"
								>
									| {stripLabel}
								</span>
							)}

							{active && (
								<span
									aria-hidden="true"
									className="pointer-events-none absolute bottom-3 left-3.5 rounded-md border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] text-white/90 backdrop-blur-md"
								>
									| {stripLabel}
								</span>
							)}
						</button>
					);
				})}
			</div>

			{/* Mobile horizontal snap peek */}
			<div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:hidden">
				{views.map((view) => (
					<figure
						key={`mob-${view.src}`}
						className="w-[84vw] shrink-0 snap-start overflow-hidden rounded-xl border border-foreground/10 bg-[#090c14]"
					>
						<WindowChrome url={view.url ?? `${project.id}.app`} theme={view.theme ?? "dark"} />
						<StageImage
							src={view.src}
							alt={view.alt[language]}
							loading="lazy"
							focalPoint={view.focalPoint}
							focalScale={view.focalScale}
							className="block aspect-[16/10] w-full object-cover object-top"
						/>
						<figcaption className="border-t border-white/10 px-3 py-2 font-mono text-[10px] text-neutral-300">
							{view.caption[language]}
						</figcaption>
					</figure>
				))}
			</div>
		</div>
	);
}
