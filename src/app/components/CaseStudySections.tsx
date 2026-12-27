import { useCallback, useState, type KeyboardEvent } from "react";
import type {
	Project,
	ProjectSection,
	ProjectShowcaseView,
} from "../data/projects";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";
import { MediaLightbox } from "./MediaLightbox";
import {
	resolveViewChromeLabel,
	StageImage,
	WindowChrome,
} from "./ProjectShowcase";

function SwitcherDeck({
	sectionId,
	label,
	views,
	accent,
	language,
}: {
	sectionId: string;
	label: string;
	views: ProjectShowcaseView[];
	accent: string;
	language: Language;
}) {
	const [activeIndex, setActiveIndex] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const closeLightbox = useCallback(() => setLightboxIndex(null), []);

	if (views.length === 0) return null;
	const active = views[activeIndex];

	const select = (next: number) => {
		const normalized = (next + views.length) % views.length;
		setDirection(next < activeIndex ? -1 : 1);
		setActiveIndex(normalized);
	};

	const onDeckKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (views.length < 2) return;
		if (event.key === "ArrowRight") {
			event.preventDefault();
			select(activeIndex + 1);
		} else if (event.key === "ArrowLeft") {
			event.preventDefault();
			select(activeIndex - 1);
		}
	};

	return (
		<section
			id={`section-${sectionId}`}
			aria-label={label}
			className="mx-auto w-full max-w-[1040px]"
			onKeyDown={onDeckKeyDown}
		>
			<div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
				<span className="tracking-[0.06em]">{label}</span>
				<div className="flex items-center gap-1">
					{views.length > 1 && (
						<button
							type="button"
							aria-label={t(language, "projects.previous")}
							onClick={() => select(activeIndex - 1)}
							className="tactile inline-flex size-11 items-center justify-center rounded-md border border-transparent text-foreground transition-colors hover:border-border hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
						>
							←
						</button>
					)}
					<span className="min-w-[2.8rem] text-center tabular-nums text-foreground/85">
						{activeIndex + 1} / {views.length}
					</span>
					{views.length > 1 && (
						<button
							type="button"
							aria-label={t(language, "projects.next")}
							onClick={() => select(activeIndex + 1)}
							className="tactile inline-flex size-11 items-center justify-center rounded-md border border-transparent text-foreground transition-colors hover:border-border hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
						>
							→
						</button>
					)}
				</div>
			</div>

			<figure>
				<div className="overflow-hidden rounded-xl border border-border bg-[#0c1018] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
					<WindowChrome
						label={resolveViewChromeLabel(active, language)}
						theme={active.theme ?? "dark"}
						language={language}
					/>
					<button
						type="button"
						aria-label={`${t(language, "projects.openFullView")}: ${active.caption[language]}`}
						onClick={() => {
							playStardewSelect();
							setLightboxIndex(activeIndex);
						}}
						className="block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-[#0c1018] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
					>
						<StageImage
							key={`${sectionId}-${active.src}-${activeIndex}`}
							src={active.src}
							alt={active.alt[language]}
							loading="lazy"
							focalPoint={active.focalPoint}
							focalScale={active.focalScale}
							fallbackLabel={t(language, "projects.imageUnavailable")}
							wrapperClassName="h-full w-full"
							className="case-still block h-full w-full object-contain"
							data-slide={direction < 0 ? "back" : "forward"}
						/>
					</button>
				</div>

				<figcaption className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
					<p className="max-w-[680px] text-pretty text-sm leading-relaxed text-muted">
						<strong className="font-medium text-foreground">
							{resolveViewChromeLabel(active, language)}.
						</strong>{" "}
						{active.caption[language]}
					</p>
					{views.length > 1 && (
						<fieldset
							className="flex shrink-0 flex-wrap items-center gap-1.5 border-0 p-0"
							aria-label={label}
						>
							{views.map((entry, idx) => {
								const isActive = idx === activeIndex;
								return (
									<button
										key={`${sectionId}-tab-${entry.src}-${idx}`}
										type="button"
										aria-pressed={isActive}
										aria-label={`${idx + 1} / ${views.length}: ${resolveViewChromeLabel(entry, language)}`}
										onClick={() => select(idx)}
										style={isActive ? { borderColor: accent } : undefined}
										className={`tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-2.5 font-mono text-xs tabular-nums transition-colors ${
											isActive
												? "bg-foreground/10 font-medium text-foreground"
												: "border-border text-muted hover:border-foreground/35 hover:text-foreground"
										}`}
									>
										{idx + 1}
									</button>
								);
							})}
						</fieldset>
					)}
				</figcaption>
			</figure>

			<MediaLightbox
				views={views}
				index={lightboxIndex}
				language={language}
				onClose={closeLightbox}
				onSelectIndex={setLightboxIndex}
			/>
		</section>
	);
}

function NarrativeSection({
	section,
	language,
}: {
	section: Extract<ProjectSection, { kind: "narrative" }>;
	language: Language;
}) {
	const [lightboxOpen, setLightboxOpen] = useState(false);
	const closeLightbox = useCallback(() => setLightboxOpen(false), []);
	const stageView = section.stage?.view;
	const isMobileStage = section.stage?.aspect === "mobile";

	return (
		<section id={`section-${section.id}`} className="space-y-8">
			<div className="mx-auto max-w-[680px]">
				<h2 className="text-balance font-sans text-xl font-medium tracking-[-0.025em] text-foreground sm:text-2xl">
					{section.heading[language]}
				</h2>
				<p className="mt-3 text-pretty text-[15px] leading-[1.7] text-muted sm:text-base">
					{section.body[language]}
				</p>
			</div>

			{stageView && (
				<figure className={`mx-auto w-full ${isMobileStage ? "max-w-[360px]" : "max-w-[1040px]"}`}>
					<div className="overflow-hidden rounded-xl border border-border bg-[#0c1018] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
						<WindowChrome
							label={resolveViewChromeLabel(stageView, language)}
							theme={stageView.theme ?? "dark"}
							language={language}
						/>
						<button
							type="button"
							aria-label={`${t(language, "projects.openFullView")}: ${stageView.caption[language]}`}
							onClick={() => {
								playStardewSelect();
								setLightboxOpen(true);
							}}
							className={`block w-full cursor-zoom-in overflow-hidden bg-[#0c1018] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent ${
								isMobileStage ? "aspect-[390/844]" : "aspect-[16/10]"
							}`}
						>
							<StageImage
								src={stageView.src}
								alt={stageView.alt[language]}
								loading="lazy"
								focalPoint={stageView.focalPoint}
								focalScale={stageView.focalScale}
								fallbackLabel={t(language, "projects.imageUnavailable")}
								wrapperClassName="h-full w-full"
								className="block h-full w-full object-contain"
							/>
						</button>
					</div>
					<figcaption className="mx-auto mt-3 max-w-[680px] text-pretty text-sm leading-relaxed text-muted">
						{stageView.caption[language]}
					</figcaption>
					<MediaLightbox
						views={[stageView]}
						index={lightboxOpen ? 0 : null}
						language={language}
						onClose={closeLightbox}
						onSelectIndex={() => {}}
					/>
				</figure>
			)}
		</section>
	);
}

export function CaseStudySections({
	project,
	sections,
	language,
}: {
	project: Project;
	sections: ProjectSection[];
	language: Language;
}) {
	return (
		<div className="mt-16 space-y-20 sm:mt-24 sm:space-y-24">
			{sections.map((section) => {
				if (section.kind === "narrative") {
					return (
						<NarrativeSection
							key={section.id}
							section={section}
							language={language}
						/>
					);
				}

				if (section.kind === "switcher") {
					return (
						<SwitcherDeck
							key={section.id}
							sectionId={section.id}
							label={section.label[language]}
							views={section.views}
							accent={project.accent}
							language={language}
						/>
					);
				}

				if (section.kind === "walkthrough" && project.walkthrough) {
					return (
						<section
							key={section.id}
							id={`section-${section.id}`}
							className="space-y-6"
						>
							<div className="mx-auto max-w-[680px]">
								<h2 className="text-balance font-sans text-xl font-medium tracking-[-0.025em] text-foreground sm:text-2xl">
									{section.heading[language]}
								</h2>
							</div>
							<figure className="mx-auto w-full max-w-[1040px]">
								<div className="overflow-hidden rounded-xl border border-border bg-[#0c1018] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
									<WindowChrome
										label="zentric.me/buyer"
										theme="dark"
										language={language}
									/>
									<video
										controls
										preload="none"
										playsInline
										poster={project.walkthrough.poster}
										className="block aspect-video w-full bg-[#080b12]"
									>
										<source src={project.walkthrough.src} type="video/mp4" />
										<track
											kind="captions"
											srcLang={language}
											src={project.walkthrough.captions[language]}
											label={language.toUpperCase()}
										/>
									</video>
								</div>
								<figcaption className="mx-auto mt-3 max-w-[680px] space-y-2 text-sm leading-relaxed text-muted">
									<p>{project.walkthrough.caption[language]}</p>
									<p>
										<a
											href={project.walkthrough.evidenceHref}
											target="_blank"
											rel="noopener noreferrer"
											className="inline-flex min-h-11 items-center font-mono text-xs text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
										>
											{project.walkthrough.evidenceLabel[language]}
										</a>
									</p>
								</figcaption>
							</figure>
						</section>
					);
				}

				if (section.kind === "evidence-ledger") {
					return (
						<section
							key={section.id}
							id={`section-${section.id}`}
							className="mx-auto w-full max-w-[680px]"
						>
							<h2 className="text-balance font-sans text-xl font-medium tracking-[-0.025em] text-foreground sm:text-2xl">
								{section.heading[language]}
							</h2>
							<dl className="mt-6 divide-y divide-border border-y border-border">
								{section.items.map((item, idx) => (
									<div
										key={`${section.id}-${idx}-${item.label[language]}`}
										className="grid gap-1.5 py-4 sm:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] sm:gap-6"
									>
										<dt className="font-mono text-xs font-medium text-foreground">
											{item.label[language]}
										</dt>
										<dd className="space-y-1.5 text-sm leading-relaxed text-muted">
											<p>{item.detail[language]}</p>
											{item.href && item.hrefLabel && (
												<a
													href={item.href}
													target="_blank"
													rel="noopener noreferrer"
													className="inline-flex min-h-9 items-center font-mono text-xs text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
												>
													{item.hrefLabel[language]}
												</a>
											)}
										</dd>
									</div>
								))}
							</dl>
						</section>
					);
				}

				return null;
			})}
		</div>
	);
}
