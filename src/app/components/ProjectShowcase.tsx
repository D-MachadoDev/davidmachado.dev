import { type ReactNode, useEffect, useRef, useState } from "react";
import type {
	Project,
	ProjectFeatureHighlightCard,
	ProjectShowcaseFeature,
} from "../data/projects";
import type { Language } from "../i18n";
import { MediaLightbox, useInspectGesture } from "./MediaLightbox";
import { ProjectLogo } from "./ProjectLogo";
import { Reveal } from "./Reveal";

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
}: {
	src: string;
	alt: string;
	loading?: "eager" | "lazy";
	priority?: "high" | "auto";
	focalPoint?: string;
	focalScale?: number;
	wrapperClassName?: string;
	className: string;
}) {
	const imgRef = useRef<HTMLImageElement | null>(null);
	const eager = loading === "eager";
	const [loadedSrc, setLoadedSrc] = useState<string | null>(eager ? src : null);
	const loaded = eager || loadedSrc === src;

	useEffect(() => {
		if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
			setLoadedSrc(src);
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

	return (
		<div className={`relative overflow-hidden bg-[#0c1018] ${wrapperClassName ?? ""}`}>
			{!loaded && (
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-white/[0.04] via-white/[0.08] to-white/[0.03]"
				/>
			)}
			<img
				ref={imgRef}
				src={src}
				alt={alt}
				loading={loading}
				decoding="async"
				fetchPriority={priority}
				style={inlineStyle}
				onLoad={() => setLoadedSrc(src)}
				onError={() => setLoadedSrc(src)}
				className={`${className} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
			/>
		</div>
	);
}

interface AuraPalette {
	base: string;
	primary: string;
	warm: string;
	deep: string;
	highlight: string;
}

const AURA_PALETTES: Record<string, AuraPalette> = {
	"#3B82F6": {
		base: "#060812",
		primary: "#2563EB",
		warm: "#F59E0B",
		deep: "#4338CA",
		highlight: "#06B6D4",
	},
	"#C59B27": {
		base: "#0A0806",
		primary: "#D4A338",
		warm: "#EA580C",
		deep: "#312E81",
		highlight: "#10B981",
	},
	"#4F46E5": {
		base: "#070713",
		primary: "#6366F1",
		warm: "#EC4899",
		deep: "#3B0764",
		highlight: "#0EA5E9",
	},
	"#F97316": {
		base: "#0B0706",
		primary: "#F97316",
		warm: "#EAB308",
		deep: "#7C2D12",
		highlight: "#FB7185",
	},
	"#F59E0B": {
		base: "#08080A",
		primary: "#F59E0B",
		warm: "#3B82F6",
		deep: "#1E1B4B",
		highlight: "#14B8A6",
	},
	"#06B6D4": {
		base: "#050A12",
		primary: "#06B6D4",
		warm: "#3B82F6",
		deep: "#1E3A8A",
		highlight: "#38BDF8",
	},
	"#0EA5E9": {
		base: "#060B14",
		primary: "#0EA5E9",
		warm: "#6366F1",
		deep: "#0F172A",
		highlight: "#22D3EE",
	},
};

export function formatDemoHost(url: string): string {
	try {
		const parsed = new URL(url);
		const pathname = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
		return `${parsed.host}${pathname}`;
	} catch {
		return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
	}
}

/**
 * Multi-layered studio Aura / Grainy Mesh Gradient (Smooth Blend) + fine film
 * grain so showcase stages and recruiter CTA cards have organic depth with
 * zero color banding.
 */
export function MeshStageBackdrop({ accent }: { accent: string }) {
	const palette = AURA_PALETTES[accent] ?? {
		base: "#07090E",
		primary: accent,
		warm: "#F59E0B",
		deep: "#4F46E5",
		highlight: "#0EA5E9",
	};

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 overflow-hidden"
			style={{ backgroundColor: palette.base }}
		>
			<div
				className="absolute inset-0"
				style={{
					backgroundImage: [
						`radial-gradient(68% 72% at 14% 18%, ${palette.primary}52 0%, transparent 66%)`,
						`radial-gradient(62% 66% at 86% 24%, ${palette.highlight}38 0%, transparent 64%)`,
						`radial-gradient(70% 70% at 26% 88%, ${palette.warm}36 0%, transparent 68%)`,
						`radial-gradient(64% 68% at 82% 84%, ${palette.deep}66 0%, transparent 68%)`,
					].join(", "),
				}}
			/>
			<div
				className="absolute -left-24 -top-24 h-80 w-80 rounded-full opacity-40 blur-[92px]"
				style={{ background: palette.primary }}
			/>
			<div
				className="absolute -bottom-24 left-1/4 h-80 w-96 rounded-full opacity-30 blur-[104px]"
				style={{ background: palette.warm }}
			/>
			<div
				className="absolute -right-20 top-1/4 h-80 w-80 rounded-full opacity-30 blur-[96px]"
				style={{ background: palette.deep }}
			/>
			<div
				className="absolute bottom-0 right-1/4 h-64 w-72 rounded-full opacity-25 blur-[84px]"
				style={{ background: palette.highlight }}
			/>
			<div
				className="absolute inset-0 opacity-[0.15] mix-blend-overlay"
				style={{
					backgroundImage:
						"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
				}}
			/>
			<div
				className="absolute inset-0"
				style={{
					background:
						"radial-gradient(120% 100% at 50% 45%, transparent 52%, rgba(0, 0, 0, 0.48) 100%)",
				}}
			/>
		</div>
	);
}

function formatChromeLabel(url: string): string {
	const cleaned = url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
	if (cleaned.startsWith("temp-auth.react-directoriomvp.pages.dev")) {
		const route = cleaned.slice("temp-auth.react-directoriomvp.pages.dev".length);
		return route ? `negozio · ${route}` : "negozio.app";
	}
	return cleaned;
}

export function WindowChrome({
	url,
	theme = "dark",
}: {
	url: string;
	theme?: "dark" | "light";
}) {
	const isLight = theme === "light";
	const label = formatChromeLabel(url);
	return (
		<div
			className={
				isLight
					? "flex items-center gap-1.5 border-b border-black/10 bg-neutral-100/95 px-2 py-1 sm:gap-2 sm:px-3 sm:py-1.5"
					: "flex items-center gap-1.5 border-b border-white/10 bg-[#14171f] px-2 py-1 sm:gap-2 sm:px-3 sm:py-1.5"
			}
		>
			<div className="flex shrink-0 items-center gap-1 sm:gap-1.5" aria-hidden="true">
				<span className="h-1.5 w-1.5 rounded-full bg-[#ff5f56]/90 sm:h-2 sm:w-2" />
				<span className="h-1.5 w-1.5 rounded-full bg-[#ffbd2e]/90 sm:h-2 sm:w-2" />
				<span className="h-1.5 w-1.5 rounded-full bg-[#27c93f]/90 sm:h-2 sm:w-2" />
			</div>
			<span
				className={
					isLight
						? "ml-1.5 max-w-full truncate font-mono text-[8px] leading-none text-neutral-500 sm:ml-2 sm:text-[9px]"
						: "ml-1.5 max-w-full truncate font-mono text-[8px] leading-none text-neutral-400 sm:ml-2 sm:text-[9px]"
				}
			>
				{label}
			</span>
		</div>
	);
}

/**
 * Tier 1 — Project Thumbnail Composition (ProjectsPage grid).
 * High-contrast dual-screen layered preview with studio rim lighting and
 * architecture badge so the first card recruiters see immediately communicates craft.
 */
export function ProjectThumbnailMosaic({
	project,
	language,
	compact = false,
}: {
	project: Project;
	language: Language;
	compact?: boolean;
}) {
	const primary = project.showcase?.[0];
	const secondary = compact ? undefined : project.showcase?.[1];
	const shortTitle = project.title.split(" — ")[0];
	if (!primary) return null;

	return (
		<div className="relative h-full w-full overflow-hidden bg-[#07090e]">
			<MeshStageBackdrop accent={project.accent} />

			{!compact && (
				<>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 top-0 z-15 h-24 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
					/>

					<div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2.5 sm:left-6 sm:top-5">
						<ProjectLogo projectId={project.id} accent={project.accent} size="sm" />
						<span className="font-sans text-base font-medium tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-xl">
							{shortTitle}
						</span>
					</div>
				</>
			)}

			<div className="relative h-full w-full">
				<div
					className={
						compact
							? "absolute inset-x-3 bottom-0 top-3 overflow-hidden rounded-t-lg border border-white/15 bg-[#0e1118] shadow-2xl"
							: "absolute left-[8%] top-[21%] w-[94%] overflow-hidden rounded-xl border border-white/15 bg-[#0e1118] shadow-[0_32px_85px_-14px_rgba(0,0,0,0.95)] transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:scale-[1.015] sm:left-[12%] sm:top-[20%]"
					}
				>
					<WindowChrome
						url={primary.url ?? `${project.id}.app`}
						theme={primary.theme ?? "dark"}
					/>
					<StageImage
						src={primary.src}
						alt={primary.alt[language]}
						loading="eager"
						priority="high"
						className="block aspect-[16/10] w-full object-cover object-top"
					/>
				</div>

				{secondary && (
					<div className="absolute bottom-3 right-3 w-[52%] overflow-hidden rounded-lg border border-white/25 bg-[#0e1118] shadow-[0_28px_75px_-12px_rgba(0,0,0,0.98)] transition-transform duration-700 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1.5 sm:bottom-5 sm:right-5 sm:w-[54%] sm:rounded-xl">
						<WindowChrome
							url={secondary.url ?? `${project.id}.app`}
							theme={secondary.theme ?? "light"}
						/>
						<StageImage
							src={secondary.src}
							alt={secondary.alt[language]}
							loading="eager"
							className="block aspect-[16/10] w-full object-cover object-top"
						/>
					</div>
				)}
			</div>
		</div>
	);
}

/**
 * Tier 2 — Cinematic Project Hero Banner (top of ProjectPage).
 * Angled multi-window interface collage faded gently into the dark ground.
 */
export function CinematicHeroCollage({
	project,
	language,
}: {
	project: Project;
	language: Language;
}) {
	const views = project.showcase ?? [];
	const shortTitle = project.title.split(" — ")[0];
	if (views.length < 3) return null;

	const columns = [
		[views[0], views[3] ?? views[0]],
		[views[2] ?? views[1], views[4] ?? views[1]],
		[views[1], views[5] ?? views[2] ?? views[0]],
	];

	return (
		<div className="relative h-[300px] w-full overflow-hidden bg-background sm:h-[440px] lg:h-[510px]">
			<MeshStageBackdrop accent={project.accent} />

			<div
				className="absolute inset-0 flex items-center justify-center"
				style={{
					WebkitMaskImage:
						"linear-gradient(180deg, black 0%, black 54%, transparent 93%)",
					maskImage:
						"linear-gradient(180deg, black 0%, black 54%, transparent 93%)",
				}}
			>
				<div className="grid w-[156%] shrink-0 -rotate-[11deg] scale-[1.04] grid-cols-3 items-start gap-3 sm:w-[140%] sm:gap-5 md:-rotate-[12deg]">
					{columns.map((col, colIdx) => {
						const colOffset =
							colIdx === 0
								? "-translate-y-4 sm:-translate-y-6"
								: colIdx === 1
									? "translate-y-4 sm:translate-y-6"
									: "-translate-y-1 sm:-translate-y-2";
						return (
							<div
								key={`hero-col-${colIdx}`}
								className={`flex flex-col gap-3 sm:gap-5 ${colOffset}`}
							>
								{col.map((view, rowIdx) => (
									<div
										key={`${view.src}-${colIdx}-${rowIdx}`}
										className="overflow-hidden rounded-lg border border-white/15 bg-[#10131b] shadow-[0_26px_65px_-16px_rgba(0,0,0,0.92)]"
									>
										<WindowChrome
											url={view.url ?? `${project.id}.app`}
											theme={view.theme ?? "dark"}
										/>
										<StageImage
											src={view.src}
											alt={view.alt[language]}
											loading="eager"
											priority={colIdx === 0 && rowIdx === 0 ? "high" : "auto"}
											className="block aspect-[16/10] w-full object-cover object-top"
										/>
									</div>
								))}
							</div>
						);
					})}
				</div>
			</div>

			<div
				aria-hidden="true"
				className="pointer-events-none absolute -inset-x-px -bottom-1 top-0 z-10"
				style={{
					background:
						"linear-gradient(180deg, rgba(7,9,14,0.72) 0%, rgba(7,9,14,0.22) 26%, transparent 48%, color-mix(in srgb, var(--background) 88%, transparent) 82%, var(--background) 95%)",
				}}
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -inset-x-px -bottom-1 z-10 h-4 bg-background"
			/>

			<div className="pointer-events-none absolute left-4 top-[4.5rem] z-20 flex items-center gap-2.5 sm:left-8 sm:top-24 sm:gap-3">
				<ProjectLogo projectId={project.id} accent={project.accent} size="md" />
				<span className="font-sans text-lg font-medium tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-2xl">
					{shortTitle}
				</span>
			</div>
		</div>
	);
}

function InspectableLayer({
	onInspect,
	className,
	children,
}: {
	onInspect: () => void;
	className: string;
	children: ReactNode;
}) {
	const gesture = useInspectGesture(onInspect);
	return (
		<button
			type="button"
			onPointerDown={gesture.onPointerDown}
			onPointerMove={gesture.onPointerMove}
			onPointerUp={gesture.onPointerUp}
			onPointerCancel={gesture.onPointerCancel}
			onPointerLeave={gesture.onPointerLeave}
			onDoubleClick={gesture.onDoubleClick}
			className={`block cursor-zoom-in text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
		>
			{children}
		</button>
	);
}

function StackedLayeredStage({
	feature,
	language,
	accent,
	onInspectView,
}: {
	feature: ProjectShowcaseFeature;
	language: Language;
	accent: string;
	onInspectView: (index: number) => void;
}) {
	const [back, middle, front] = feature.views;
	return (
		<div className="group/stage relative overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] px-4 py-8 sm:px-10 sm:py-12">
			<MeshStageBackdrop accent={accent} />

			<div className="relative mx-auto flex max-w-5xl flex-col items-center">
				{back && (
					<InspectableLayer
						onInspect={() => onInspectView(0)}
						className="stage-layer w-[86%] self-end overflow-hidden rounded-t-xl border border-white/15 bg-[#11141d] opacity-85 shadow-2xl group-hover/stage:-translate-y-2 group-hover/stage:opacity-95 sm:w-[78%]"
					>
						<WindowChrome
							url={back.url ?? "app"}
							theme={back.theme ?? "dark"}
						/>
						<StageImage
							src={back.src}
							alt={back.alt[language]}
							loading="lazy"
							className="block aspect-[16/9] w-full object-cover object-top"
						/>
					</InspectableLayer>
				)}

				{middle && (
					<InspectableLayer
						onInspect={() => onInspectView(1)}
						className={`stage-layer relative z-10 -mt-12 w-[92%] self-center overflow-hidden rounded-t-xl border border-white/20 shadow-[0_24px_70px_-10px_rgba(0,0,0,0.9)] group-hover/stage:-translate-y-1 sm:-mt-28 sm:w-[86%] ${
							middle.theme === "light" ? "bg-[#f8f8f8]" : "bg-[#10131a]"
						}`}
					>
						<WindowChrome
							url={middle.url ?? "app"}
							theme={middle.theme ?? "light"}
						/>
						<StageImage
							src={middle.src}
							alt={middle.alt[language]}
							loading="lazy"
							className="block aspect-[16/9] w-full object-cover object-top"
						/>
					</InspectableLayer>
				)}

				{front && (
					<InspectableLayer
						onInspect={() => onInspectView(2)}
						className={`stage-layer relative z-20 -mt-12 w-full self-start overflow-hidden rounded-xl border border-white/25 shadow-[0_32px_90px_-12px_rgba(0,0,0,0.95)] group-hover/stage:scale-[1.012] sm:-mt-28 sm:w-[94%] ${
							front.theme === "light" ? "bg-[#f8f8f8]" : "bg-[#10131a]"
						}`}
					>
						<WindowChrome
							url={front.url ?? "app"}
							theme={front.theme ?? "dark"}
						/>
						<StageImage
							src={front.src}
							alt={front.alt[language]}
							loading="lazy"
							className="block aspect-[16/10] w-full object-cover object-top"
						/>
					</InspectableLayer>
				)}
			</div>
		</div>
	);
}

function FloatingCardInspector({
	card,
	language,
}: {
	card: ProjectFeatureHighlightCard;
	language: Language;
}) {
	return (
		<div className="rounded-xl border border-white/15 bg-[#11141c]/95 p-4 text-left shadow-[0_25px_65px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md">
			<div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2.5">
				<span className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-300">
					{card.eyebrow[language]}
				</span>
				<span className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] text-white/80">
					{card.badge}
				</span>
			</div>
			<p className="mt-3 font-sans text-sm font-medium text-white">
				{card.title[language]}
			</p>
			<ul className="mt-2.5 space-y-1.5">
				{card.items[language].map((item) => (
					<li
						key={item}
						className="flex items-start gap-2 font-mono text-[10px] leading-relaxed text-neutral-300"
					>
						<span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
						<span>{item}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

function PerspectiveFeatureStage({
	feature,
	language,
	accent,
	onInspectView,
}: {
	feature: ProjectShowcaseFeature;
	language: Language;
	accent: string;
	onInspectView: (index: number) => void;
}) {
	const main = feature.views[0];
	if (!main) return null;

	return (
		<div className="group/stage relative overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] px-4 py-8 sm:px-10 sm:py-14">
			<MeshStageBackdrop accent={accent} />

			<div className="relative mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-[1.55fr_0.85fr]">
				<InspectableLayer
					onInspect={() => onInspectView(0)}
					className="w-full overflow-hidden rounded-xl border border-white/20 bg-[#10131b] shadow-[0_35px_85px_-18px_rgba(0,0,0,0.95)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:[transform:perspective(1300px)_rotateX(8deg)_rotateY(10deg)_rotateZ(-1.5deg)] md:group-hover/stage:[transform:perspective(1300px)_rotateX(3deg)_rotateY(4deg)_rotateZ(0deg)]"
				>
					<WindowChrome
						url={main.url ?? "app"}
						theme={main.theme ?? "dark"}
					/>
					<StageImage
						src={main.src}
						alt={main.alt[language]}
						loading="lazy"
						focalPoint={main.focalPoint}
						focalScale={main.focalScale}
						className="block h-auto w-full object-cover"
					/>
				</InspectableLayer>

				{feature.card && (
					<div className="relative z-10 lg:-ml-10">
						<FloatingCardInspector card={feature.card} language={language} />
					</div>
				)}
			</div>
		</div>
	);
}

/**
 * Tier 3 Close-up Stage: full-width primary UI showcase with optional second
 * layered view and floating technical readout so RBAC/workflow views never look tiny.
 */
function CloseupArchitectureStage({
	feature,
	language,
	accent,
	onInspectView,
}: {
	feature: ProjectShowcaseFeature;
	language: Language;
	accent: string;
	onInspectView: (index: number) => void;
}) {
	const main = feature.views[0];
	const secondary = feature.views[1];
	if (!main) return null;

	return (
		<div className="group/stage relative overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] px-4 py-8 sm:px-10 sm:py-12">
			<MeshStageBackdrop accent={accent} />

			<div className="relative mx-auto max-w-5xl">
				<InspectableLayer
					onInspect={() => onInspectView(0)}
					className={`stage-layer w-full overflow-hidden rounded-xl border border-white/20 shadow-[0_32px_90px_-15px_rgba(0,0,0,0.95)] group-hover/stage:scale-[1.008] ${
						(main.theme ?? "light") === "light" ? "bg-[#f8f8f8]" : "bg-[#10131b]"
					}`}
				>
					<WindowChrome
						url={main.url ?? "app"}
						theme={main.theme ?? "light"}
					/>
					<StageImage
						src={main.src}
						alt={main.alt[language]}
						loading="lazy"
						focalPoint={main.focalPoint}
						focalScale={main.focalScale}
						className="block h-auto w-full object-cover"
					/>
				</InspectableLayer>

				<div className="mt-6 grid items-end gap-5 lg:relative lg:z-10 lg:-mt-20 lg:grid-cols-[1fr_1.05fr] lg:px-6">
					{secondary && (
						<InspectableLayer
							onInspect={() => onInspectView(1)}
							className={`stage-layer w-full overflow-hidden rounded-xl border border-white/20 shadow-[0_28px_75px_-12px_rgba(0,0,0,0.95)] group-hover/stage:-translate-y-1.5 ${
								(secondary.theme ?? "light") === "light" ? "bg-[#f8f8f8]" : "bg-[#10131b]"
							}`}
						>
							<WindowChrome
								url={secondary.url ?? "app"}
								theme={secondary.theme ?? "light"}
							/>
							<StageImage
								src={secondary.src}
								alt={secondary.alt[language]}
								loading="lazy"
								focalPoint={secondary.focalPoint}
								focalScale={secondary.focalScale}
								className="block aspect-[16/10] w-full object-cover object-top"
							/>
						</InspectableLayer>
					)}

					{feature.card && (
						<div
							className={`stage-layer group-hover/stage:-translate-y-1 ${secondary ? "" : "lg:col-span-2 lg:max-w-lg lg:ml-auto"}`}
						>
							<FloatingCardInspector card={feature.card} language={language} />
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

/**
 * Tier 3 — Narrative Feature Showcases (ProjectPage body).
 */
export function ProjectFeatureShowcases({
	features,
	accent,
	language,
}: {
	features: ProjectShowcaseFeature[];
	accent: string;
	language: Language;
}) {
	const [lightboxState, setLightboxState] = useState<{
		featureId: string;
		index: number;
	} | null>(null);

	const activeFeature = lightboxState
		? features.find((entry) => entry.id === lightboxState.featureId)
		: undefined;

	return (
		<div className="space-y-16 sm:space-y-20">
			{features.map((feature, idx) => (
				<Reveal key={feature.id} delayMs={idx * 45} variant="scale">
					<section aria-labelledby={`feature-${feature.id}`}>
						<div className="max-w-2xl">
							<p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
								06.{idx + 1} / {feature.eyebrow[language]}
							</p>
							<h3
								id={`feature-${feature.id}`}
								className="mt-2 font-editorial text-3xl tracking-tight text-foreground sm:text-4xl"
							>
								{feature.title[language]}
							</h3>
							<p className="mt-3 text-pretty text-sm leading-relaxed text-muted sm:text-base">
								{feature.description[language]}
							</p>
						</div>

						<div className="mt-6">
							{feature.layout === "stacked" && (
								<StackedLayeredStage
									feature={feature}
									language={language}
									accent={accent}
									onInspectView={(viewIdx) =>
										setLightboxState({ featureId: feature.id, index: viewIdx })
									}
								/>
							)}
							{feature.layout === "perspective" && (
								<PerspectiveFeatureStage
									feature={feature}
									language={language}
									accent={accent}
									onInspectView={(viewIdx) =>
										setLightboxState({ featureId: feature.id, index: viewIdx })
									}
								/>
							)}
							{feature.layout === "closeup" && (
								<CloseupArchitectureStage
									feature={feature}
									language={language}
									accent={accent}
									onInspectView={(viewIdx) =>
										setLightboxState({ featureId: feature.id, index: viewIdx })
									}
								/>
							)}
						</div>
					</section>
				</Reveal>
			))}

			<MediaLightbox
				views={activeFeature?.views ?? []}
				index={activeFeature ? (lightboxState?.index ?? null) : null}
				language={language}
				fallbackAppId={activeFeature?.id ?? "preview"}
				onClose={() => setLightboxState(null)}
				onSelectIndex={(nextIndex) =>
					setLightboxState((prev) =>
						prev ? { ...prev, index: nextIndex } : null,
					)
				}
			/>
		</div>
	);
}
