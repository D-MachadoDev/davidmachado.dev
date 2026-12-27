import { useCallback, useEffect, useRef, useState } from "react";
import type {
	Project,
	ProjectShowcaseFeature,
	ProjectShowcaseView,
} from "../data/projects";
import { t, type Language } from "../i18n";
import { MediaLightbox } from "./MediaLightbox";

/**
 * Decoupled media image wrapper for project surfaces:
 * renders eager above-the-fold frames at full opacity immediately (zero SSR
 * reload blink) and gently fades in below-the-fold lazy captures on arrival.
 */
export function StageImage({
	src,
	alt,
	loading = "lazy",
	priority,
	focalPoint,
	focalScale,
	wrapperClassName,
	className,
	fallbackLabel = "Screenshot unavailable",
}: {
	src: string;
	alt: string;
	loading?: "eager" | "lazy";
	priority?: "high" | "auto";
	focalPoint?: string;
	focalScale?: number;
	wrapperClassName?: string;
	className: string;
	fallbackLabel?: string;
}) {
	const imgRef = useRef<HTMLImageElement | null>(null);
	const eager = loading === "eager";
	const [loadedSrc, setLoadedSrc] = useState<string | null>(eager ? src : null);
	const [failedSrc, setFailedSrc] = useState<string | null>(null);
	const failed = failedSrc === src;
	const loaded = !failed && (eager || loadedSrc === src);

	useEffect(() => {
		const el = imgRef.current;
		if (!el?.complete) return;
		if (el.naturalWidth > 0) {
			setLoadedSrc(src);
			setFailedSrc(null);
		} else {
			setFailedSrc(src);
		}
	}, [src]);

	const inlineStyle =
		focalPoint || focalScale
			? {
					objectPosition: focalPoint ?? "50% 50%",
					transformOrigin: focalPoint ?? "50% 50%",
					transform: focalScale ? `scale(${focalScale})` : undefined,
				}
			: undefined;

	const priorityAttr = priority
		? ({ fetchpriority: priority } as Record<string, string>)
		: undefined;

	return (
		<div className={`relative overflow-hidden bg-[#0c1018] ${wrapperClassName ?? ""}`}>
			{!loaded && !failed && (
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 bg-white/[0.05]"
				/>
			)}
			{failed ? (
				<div
					role="img"
					aria-label={alt || fallbackLabel}
					className={`${className} flex min-h-[180px] items-center justify-center border border-dashed border-white/15 bg-[#0c1018] px-4 py-8 text-center font-mono text-xs text-neutral-300`}
				>
					<span>{fallbackLabel}</span>
				</div>
			) : (
				<img
					ref={imgRef}
					src={src}
					alt={alt}
					loading={loading}
					decoding="async"
					{...priorityAttr}
					style={inlineStyle}
					onLoad={() => {
						setFailedSrc(null);
						setLoadedSrc(src);
					}}
					onError={() => setFailedSrc(src)}
					className={`${className} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
				/>
			)}
		</div>
	);
}

export function formatDemoHost(url: string): string {
	try {
		const parsed = new URL(url);
		const pathname = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
		return `${parsed.host}${pathname}`;
	} catch {
		return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
	}
}

export function MeshStageBackdrop() {
	return <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#111317]" />;
}

export function resolveViewChromeLabel(
	view: Pick<ProjectShowcaseView, "chromeLabel" | "url">,
	language: Language,
): string {
	const raw = view.chromeLabel ?? view.url;
	if (!raw || raw.trim().length === 0) {
		return t(language, "projects.captureLabel");
	}
	return raw.replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

function formatChromeLabel(url: string): string {
	return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

export function WindowChrome({
	url,
	label,
	theme = "dark",
	language = "en",
}: {
	url?: string;
	label?: string;
	theme?: "dark" | "light";
	language?: Language;
}) {
	const isLight = theme === "light";
	const displayLabel = label ?? (url ? formatChromeLabel(url) : t(language, "projects.captureLabel"));
	return (
		<div
			className={
				isLight
					? "flex items-center gap-1.5 border-b border-black/10 bg-neutral-100/95 px-2 py-1 sm:gap-2 sm:px-3 sm:py-1.5"
					: "flex items-center gap-1.5 border-b border-white/10 bg-[#14171f] px-2 py-1 sm:gap-2 sm:px-3 sm:py-1.5"
			}
		>
			<span
				className={
					isLight
						? "max-w-full truncate font-mono text-[8px] leading-none text-neutral-700 sm:text-[9px]"
						: "max-w-full truncate font-mono text-[8px] leading-none text-neutral-400 sm:text-[9px]"
				}
			>
				{displayLabel}
			</span>
		</div>
	);
}

export function ProjectThumbnailMosaic({
	project,
	language,
	compact = false,
	eager = false,
}: {
	project: Project;
	language: Language;
	compact?: boolean;
	eager?: boolean;
}) {
	const primary = project.showcase?.[0];
	const secondary = compact ? undefined : project.showcase?.[1];
	if (!primary) return null;

	return (
		<div className="relative h-full w-full overflow-hidden bg-[#07090e]">
			<MeshStageBackdrop />

			<div className="relative h-full w-full">
				<div
					className={
						compact
							? "absolute inset-x-3 bottom-0 top-3 overflow-hidden rounded-t-lg border border-white/15 bg-[#0e1118] shadow-2xl"
							: "absolute left-[7%] top-[12%] w-[94%] overflow-hidden rounded-lg border border-white/15 bg-[#0e1118] shadow-[0_32px_85px_-14px_rgba(0,0,0,0.95)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.02] sm:left-[10%] sm:top-[12%]"
					}
				>
					<WindowChrome
						label={resolveViewChromeLabel(primary, language)}
						theme={primary.theme ?? "dark"}
						language={language}
					/>
					<StageImage
						src={primary.src}
						alt={primary.alt[language]}
						loading={eager ? "eager" : "lazy"}
						priority={eager ? "high" : undefined}
						className="block aspect-[16/10] w-full object-cover object-top"
					/>
				</div>
				{secondary && (
					<div className="absolute bottom-3 right-3 w-[52%] overflow-hidden rounded-lg border border-white/25 bg-[#0e1118] shadow-[0_28px_75px_-12px_rgba(0,0,0,0.98)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1.5 group-hover:-translate-y-2 sm:bottom-5 sm:right-5 sm:w-[54%]">
						<WindowChrome
							label={resolveViewChromeLabel(secondary, language)}
							theme={secondary.theme ?? "light"}
							language={language}
						/>
						<StageImage
							src={secondary.src}
							alt={secondary.alt[language]}
							loading={eager ? "eager" : "lazy"}
							className="block aspect-[16/10] w-full object-cover object-top"
						/>
					</div>
				)}
			</div>
		</div>
	);
}

export function ProjectFeatureShowcases({
	features,
	language,
}: {
	features: ProjectShowcaseFeature[];
	language: Language;
}) {
	const [lightboxState, setLightboxState] = useState<{
		featureId: string;
		index: number;
	} | null>(null);

	const activeFeature = lightboxState
		? features.find((entry) => entry.id === lightboxState.featureId)
		: undefined;

	const handleCloseLightbox = useCallback(() => {
		setLightboxState(null);
	}, []);

	const handleSelectLightboxIndex = useCallback((nextIndex: number) => {
		setLightboxState((prev) => (prev ? { ...prev, index: nextIndex } : null));
	}, []);

	return (
		<div className="space-y-14">
			{features.map((feature) => (
				<section key={feature.id} aria-labelledby={`feature-${feature.id}`} className="border-t border-border pt-7">
					<h3 id={`feature-${feature.id}`} className="max-w-2xl text-2xl font-medium tracking-tight">
						{feature.title[language]}
					</h3>
					{feature.description[language] && (
						<p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted">{feature.description[language]}</p>
					)}
					<div className="mt-5 grid gap-4 md:grid-cols-2">
						{feature.views.map((view, index) => (
							<button
								key={`${feature.id}-${view.src}-${index}`}
								type="button"
								aria-label={view.caption[language]}
								onClick={() => setLightboxState({ featureId: feature.id, index })}
								className="cursor-zoom-in overflow-hidden border border-border text-left focus-visible:-outline-offset-4"
							>
								<img src={view.src} alt={view.alt[language]} loading="lazy" decoding="async" className="block aspect-[16/10] w-full bg-[#111317] object-contain" />
							</button>
						))}
					</div>
					{feature.card && (
						<div className="mt-5 max-w-2xl">
							<p className="font-medium">{feature.card.title[language]}</p>
							<ul className="mt-2 divide-y divide-border text-sm leading-relaxed text-muted">
								{feature.card.items[language].map((item) => <li key={item} className="py-2">{item}</li>)}
							</ul>
						</div>
					)}
				</section>
			))}
			<MediaLightbox
				views={activeFeature?.views ?? []}
				index={activeFeature ? (lightboxState?.index ?? null) : null}
				language={language}
				onClose={handleCloseLightbox}
				onSelectIndex={handleSelectLightboxIndex}
			/>
		</div>
	);
}
