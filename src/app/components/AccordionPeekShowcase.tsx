import { useCallback, useEffect, useRef, useState } from "react";
import type { Project, ProjectShowcaseView } from "../data/projects";
import type { Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";
import { MediaLightbox, useInspectGesture } from "./MediaLightbox";
import { StageImage, WindowChrome } from "./ProjectShowcase";

function shortSurfaceLabel(view: ProjectShowcaseView, fallbackId: string, index: number): string {
	if (!view.url) return `${fallbackId} · ${String(index + 1).padStart(2, "0")}`;
	const cleaned = view.url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
	const slashIndex = cleaned.indexOf("/");
	if (slashIndex !== -1 && slashIndex < cleaned.length - 1) {
		return cleaned.slice(slashIndex + 1).replace(/^\//, "");
	}
	return cleaned.split(".")[0] || `${fallbackId} ${index + 1}`;
}

function PeekRailSlice({
	view,
	idx,
	active,
	projectId,
	language,
	onActivate,
	onHoverActivate,
	onCancelHover,
}: {
	view: ProjectShowcaseView;
	idx: number;
	active: boolean;
	projectId: string;
	language: Language;
	onActivate: () => void;
	onHoverActivate: () => void;
	onCancelHover: () => void;
}) {
	const stripLabel = shortSurfaceLabel(view, projectId, idx);

	return (
		<button
			type="button"
			aria-pressed={active}
			aria-label={`${stripLabel} — ${view.caption[language]}`}
			onPointerEnter={(e) => {
				if (e.pointerType === "mouse" && !active) {
					onHoverActivate();
				}
			}}
			onPointerLeave={onCancelHover}
			onClick={() => {
				if (!active) {
					playStardewSelect();
					onActivate();
				}
			}}
			className={`group/slice relative flex h-full w-[52px] shrink-0 overflow-hidden rounded-xl border text-left transition-[border-color,opacity] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
				active
					? "border-accent/65 bg-[#080b12] opacity-100"
					: "cursor-pointer border-foreground/10 bg-[#0b0e16] opacity-70 hover:border-foreground/35 hover:opacity-100"
			}`}
		>
			<div className="relative flex h-full w-full flex-col overflow-hidden">
				<WindowChrome url={view.url ?? `${projectId}.app`} theme={view.theme ?? "dark"} />
				<div className="relative flex-1 overflow-hidden">
					<StageImage
						src={view.src}
						alt=""
						loading={idx < 3 ? "eager" : "lazy"}
						focalPoint={view.focalPoint}
						wrapperClassName="h-full w-full"
						className="h-full w-full object-cover object-top"
					/>
					<div
						aria-hidden="true"
						className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
							active
								? "bg-gradient-to-t from-black/80 via-black/35 to-black/15"
								: "bg-gradient-to-t from-black/90 via-black/55 to-black/30"
						}`}
					/>
				</div>
			</div>

			<span
				aria-hidden="true"
				className={`pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded border px-1 py-1.5 font-mono text-[10px] tracking-[0.12em] [writing-mode:vertical-rl] rotate-180 transition-colors duration-200 ${
					active
						? "border-accent/80 bg-[#0b1324]/95 text-white"
						: "border-white/15 bg-black/88 text-white/95"
				}`}
			>
				| {stripLabel}
			</span>
		</button>
	);
}

function ActivePeekStage({
	view,
	idx,
	projectId,
	language,
	onInspect,
}: {
	view: ProjectShowcaseView;
	idx: number;
	projectId: string;
	language: Language;
	onInspect: () => void;
}) {
	const stripLabel = shortSurfaceLabel(view, projectId, idx);
	const baseScale = view.focalScale && view.focalScale > 1 ? view.focalScale : undefined;
	const gesture = useInspectGesture(onInspect);

	return (
		<button
			type="button"
			aria-label={`${view.caption[language]}`}
			onPointerDown={gesture.onPointerDown}
			onPointerMove={gesture.onPointerMove}
			onPointerUp={gesture.onPointerUp}
			onPointerCancel={gesture.onPointerCancel}
			onPointerLeave={gesture.onPointerLeave}
			onDoubleClick={gesture.onDoubleClick}
			className="relative flex h-full min-w-0 flex-1 cursor-zoom-in flex-col overflow-hidden rounded-xl border border-foreground/20 bg-[#080b12] text-left shadow-[0_24px_65px_-16px_rgba(0,0,0,0.65)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
		>
			<WindowChrome url={view.url ?? `${projectId}.app`} theme={view.theme ?? "dark"} />
			<div key={view.src} className="page-enter relative flex-1 overflow-hidden">
				<StageImage
					src={view.src}
					alt={view.alt[language]}
					loading="eager"
					priority="high"
					focalPoint={view.focalPoint}
					focalScale={baseScale}
					wrapperClassName="h-full w-full"
					className="h-full w-full object-cover object-top"
				/>
			</div>
			<span
				aria-hidden="true"
				className="pointer-events-none absolute bottom-3 left-3.5 rounded-md border border-white/20 bg-black/88 px-2.5 py-1 font-mono text-[10px] text-white"
			>
				| {stripLabel}
			</span>
		</button>
	);
}

function MobilePeekCard({
	view,
	projectId,
	language,
	onInspect,
}: {
	view: ProjectShowcaseView;
	projectId: string;
	language: Language;
	onInspect: () => void;
}) {
	const gesture = useInspectGesture(onInspect);

	return (
		<figure
			onPointerDown={gesture.onPointerDown}
			onPointerMove={gesture.onPointerMove}
			onPointerUp={gesture.onPointerUp}
			onPointerCancel={gesture.onPointerCancel}
			onPointerLeave={gesture.onPointerLeave}
			onDoubleClick={gesture.onDoubleClick}
			className="w-[84vw] shrink-0 snap-start overflow-hidden rounded-xl border border-foreground/10 bg-[#090c14]"
		>
			<WindowChrome url={view.url ?? `${projectId}.app`} theme={view.theme ?? "dark"} />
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
	);
}

/**
 * Zero-CLS Peek Gallery (desktop) + horizontal snap strip (mobile).
 * Uses a fixed main viewport + fixed-width vertical peek rails so hovering
 * swaps the preview cleanly via compositor transforms with zero layout shift (CLS = 0).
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
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const hoverTimerRef = useRef<number | null>(null);

	const clearHoverTimer = useCallback(() => {
		if (hoverTimerRef.current !== null) {
			window.clearTimeout(hoverTimerRef.current);
			hoverTimerRef.current = null;
		}
	}, []);

	useEffect(() => clearHoverTimer, [clearHoverTimer]);

	if (views.length < 2) return null;

	const safeIndex = Math.min(activeIndex, views.length - 1);
	const activeView = views[safeIndex];

	return (
		<div className="mt-6">
			<div className="mb-3 flex items-center justify-between gap-4 font-mono text-[10px] text-muted">
				<span className="truncate">{activeView.caption[language]}</span>
				<span className="shrink-0 tabular-nums tracking-[0.16em] text-foreground/80">
					{safeIndex + 1} / {views.length}
				</span>
			</div>

			{/* Fixed-geometry main stage + vertical peek rail (0.000 CLS on hover) */}
			<div className="hidden h-[400px] gap-2.5 md:flex lg:h-[470px]">
				<ActivePeekStage
					view={activeView}
					idx={safeIndex}
					projectId={project.id}
					language={language}
					onInspect={() => setLightboxIndex(safeIndex)}
				/>

				<div className="flex h-full shrink-0 gap-2">
					{views.map((view, idx) => (
						<PeekRailSlice
							key={view.src}
							view={view}
							idx={idx}
							active={idx === safeIndex}
							projectId={project.id}
							language={language}
							onActivate={() => setActiveIndex(idx)}
							onHoverActivate={() => {
								clearHoverTimer();
								hoverTimerRef.current = window.setTimeout(() => {
									hoverTimerRef.current = null;
									setActiveIndex(idx);
								}, 35);
							}}
							onCancelHover={clearHoverTimer}
						/>
					))}
				</div>
			</div>

			{/* Mobile horizontal snap peek */}
			<div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:hidden">
				{views.map((view, idx) => (
					<MobilePeekCard
						key={`mob-${view.src}`}
						view={view}
						projectId={project.id}
						language={language}
						onInspect={() => setLightboxIndex(idx)}
					/>
				))}
			</div>

			<MediaLightbox
				views={views}
				index={lightboxIndex}
				language={language}
				fallbackAppId={project.id}
				onClose={() => setLightboxIndex(null)}
				onSelectIndex={setLightboxIndex}
			/>
		</div>
	);
}
