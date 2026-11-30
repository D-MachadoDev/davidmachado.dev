import type {
	Project,
	ProjectFeatureHighlightCard,
	ProjectShowcaseFeature,
} from "../data/projects";
import { t, type Language } from "../i18n";
import { ProjectLogo } from "./ProjectLogo";
import { Reveal } from "./Reveal";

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

function WindowChrome({
	url,
	theme = "dark",
}: {
	url: string;
	theme?: "dark" | "light";
}) {
	const isLight = theme === "light";
	return (
		<div
			className={
				isLight
					? "flex items-center gap-2 border-b border-black/10 bg-neutral-100/95 px-3 py-1.5"
					: "flex items-center gap-2 border-b border-white/10 bg-[#14171f] px-3 py-1.5"
			}
		>
			<div className="flex items-center gap-1.5" aria-hidden="true">
				<span className="h-2 w-2 rounded-full bg-[#ff5f56]/90" />
				<span className="h-2 w-2 rounded-full bg-[#ffbd2e]/90" />
				<span className="h-2 w-2 rounded-full bg-[#27c93f]/90" />
			</div>
			<span
				className={
					isLight
						? "ml-2 truncate font-mono text-[9px] text-neutral-500"
						: "ml-2 truncate font-mono text-[9px] text-neutral-400"
				}
			>
				{url}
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
}: {
	project: Project;
	language: Language;
}) {
	const primary = project.showcase?.[0];
	const secondary = project.showcase?.[1];
	const shortTitle = project.title.split(" — ")[0];
	if (!primary) return null;

	return (
		<div className="relative h-full w-full overflow-hidden bg-[#07090e]">
			<MeshStageBackdrop accent={project.accent} />

			<div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2.5 sm:left-6 sm:top-6">
				<ProjectLogo projectId={project.id} accent={project.accent} size="sm" />
				<span className="font-sans text-lg font-medium tracking-tight text-white drop-shadow-sm sm:text-xl">
					{shortTitle}
				</span>
			</div>

			<div className="pointer-events-none absolute right-4 top-4 z-20 hidden items-center gap-2 sm:inline-flex">
				{project.link && (
					<span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-950/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-emerald-300 backdrop-blur-md">
						<span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
						{t(language, "projects.liveBadge")}
					</span>
				)}
				<span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[9px] tracking-[0.08em] text-white/85 backdrop-blur-md">
					{project.architectureBadge}
				</span>
			</div>

			<div className="relative h-full w-full">
				<div className="absolute left-[10%] top-[18%] w-[94%] overflow-hidden rounded-xl border border-white/15 bg-[#0e1118] shadow-[0_32px_85px_-14px_rgba(0,0,0,0.95)] transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:scale-[1.015] sm:left-[14%] sm:top-[20%]">
					<WindowChrome
						url={primary.url ?? `${project.id}.app`}
						theme={primary.theme ?? "dark"}
					/>
					<img
						src={primary.src}
						alt={primary.alt[language]}
						loading="eager"
						className="block aspect-[16/10] w-full object-cover object-top"
					/>
				</div>

				{secondary && (
					<div className="absolute bottom-3.5 right-3.5 w-[56%] overflow-hidden rounded-xl border border-white/25 bg-[#0e1118] shadow-[0_32px_80px_-12px_rgba(0,0,0,0.98)] transition-transform duration-700 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1.5 sm:bottom-5 sm:right-5">
						<WindowChrome
							url={secondary.url ?? `${project.id}.app`}
							theme={secondary.theme ?? "light"}
						/>
						<img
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

	const tiles = [
		views[0],
		views[2] ?? views[1],
		views[1],
		views[3] ?? views[0],
		views[4] ?? views[2] ?? views[0],
		views[5] ?? views[1],
	];

	return (
		<div className="relative h-[340px] w-full overflow-hidden bg-[#07090e] sm:h-[460px] lg:h-[540px]">
			<MeshStageBackdrop accent={project.accent} />

			<div className="absolute inset-0 flex items-center justify-center">
				<div className="grid w-[138%] shrink-0 -rotate-[12deg] scale-[1.05] grid-cols-3 gap-4 sm:w-[126%] sm:gap-6 md:-rotate-[13deg]">
					{tiles.map((view, idx) => (
						<div
							key={`${view.src}-${idx}`}
							className={
								idx % 2 === 1
									? "translate-y-6 overflow-hidden rounded-lg border border-white/15 bg-[#10131b] shadow-[0_30px_70px_-18px_rgba(0,0,0,0.95)]"
									: "-translate-y-3 overflow-hidden rounded-lg border border-white/15 bg-[#10131b] shadow-[0_30px_70px_-18px_rgba(0,0,0,0.95)]"
							}
						>
							<WindowChrome
								url={view.url ?? `${project.id}.app`}
								theme={view.theme ?? "dark"}
							/>
							<img
								src={view.src}
								alt={view.alt[language]}
								loading={idx < 3 ? "eager" : "lazy"}
								className="block aspect-[16/10] w-full object-cover object-top"
							/>
						</div>
					))}
				</div>
			</div>

			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 z-10"
				style={{
					background:
						"linear-gradient(180deg, rgba(7,9,14,0.34) 0%, rgba(7,9,14,0.08) 42%, color-mix(in srgb, var(--background) 85%, transparent) 84%, var(--background) 100%)",
				}}
			/>

			<div className="pointer-events-none absolute left-5 top-20 z-20 flex items-center gap-3 sm:left-8 sm:top-24">
				<ProjectLogo projectId={project.id} accent={project.accent} size="md" />
				<span className="font-sans text-xl font-medium tracking-tight text-white drop-shadow sm:text-2xl">
					{shortTitle}
				</span>
			</div>

			<div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 pb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground/75 sm:px-8">
				<span>{project.architectureBadge}</span>
				<div className="pointer-events-auto flex items-center gap-3">
					<span className="hidden sm:inline">
						{views.length} {t(language, "projects.liveSurfaces")}
					</span>
					{project.link && (
						<a
							href={project.link}
							target="_blank"
							rel="noopener noreferrer"
							className="group/demo tactile inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-background/90 px-3 py-1 font-mono text-[10px] lowercase tracking-normal text-foreground shadow-sm backdrop-blur-md hover:-translate-y-0.5 hover:border-emerald-400"
						>
							<span className="h-1.5 w-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
							{t(language, "projects.demo")}{" "}
							<span
								aria-hidden="true"
								className="transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
							>
								↗
							</span>
						</a>
					)}
				</div>
			</div>
		</div>
	);
}

function StackedLayeredStage({
	feature,
	language,
	accent,
}: {
	feature: ProjectShowcaseFeature;
	language: Language;
	accent: string;
}) {
	const [back, middle, front] = feature.views;
	return (
		<div className="relative overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] px-4 py-8 sm:px-10 sm:py-12">
			<MeshStageBackdrop accent={accent} />

			<div className="relative mx-auto flex max-w-5xl flex-col items-center">
				{back && (
					<div className="w-[86%] self-end overflow-hidden rounded-t-xl border border-white/15 bg-[#11141d] opacity-85 shadow-2xl sm:w-[78%]">
						<WindowChrome
							url={back.url ?? "app"}
							theme={back.theme ?? "dark"}
						/>
						<img
							src={back.src}
							alt={back.alt[language]}
							loading="lazy"
							className="block aspect-[16/9] w-full object-cover object-top"
						/>
					</div>
				)}

				{middle && (
					<div className="relative z-10 -mt-12 w-[92%] self-center overflow-hidden rounded-t-xl border border-white/20 bg-white shadow-[0_24px_70px_-10px_rgba(0,0,0,0.9)] sm:-mt-28 sm:w-[86%]">
						<WindowChrome
							url={middle.url ?? "app"}
							theme={middle.theme ?? "light"}
						/>
						<img
							src={middle.src}
							alt={middle.alt[language]}
							loading="lazy"
							className="block aspect-[16/9] w-full object-cover object-top"
						/>
					</div>
				)}

				{front && (
					<div className="relative z-20 -mt-12 w-full self-start overflow-hidden rounded-xl border border-white/25 bg-[#10131a] shadow-[0_32px_90px_-12px_rgba(0,0,0,0.95)] sm:-mt-28 sm:w-[94%]">
						<WindowChrome
							url={front.url ?? "app"}
							theme={front.theme ?? "dark"}
						/>
						<img
							src={front.src}
							alt={front.alt[language]}
							loading="lazy"
							className="block aspect-[16/10] w-full object-cover object-top"
						/>
					</div>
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
				<span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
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
}: {
	feature: ProjectShowcaseFeature;
	language: Language;
	accent: string;
}) {
	const main = feature.views[0];
	if (!main) return null;

	return (
		<div className="relative overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] px-4 py-8 sm:px-10 sm:py-14">
			<MeshStageBackdrop accent={accent} />

			<div className="relative mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-[1.55fr_0.85fr]">
				<div className="overflow-hidden rounded-xl border border-white/20 bg-[#10131b] shadow-[0_35px_85px_-18px_rgba(0,0,0,0.95)] transition-transform duration-700 ease-out md:[transform:perspective(1300px)_rotateX(8deg)_rotateY(10deg)_rotateZ(-1.5deg)] md:hover:[transform:perspective(1300px)_rotateX(3deg)_rotateY(4deg)_rotateZ(0deg)]">
					<WindowChrome
						url={main.url ?? "app"}
						theme={main.theme ?? "dark"}
					/>
					<img
						src={main.src}
						alt={main.alt[language]}
						loading="lazy"
						className="block h-auto w-full object-cover"
					/>
				</div>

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
}: {
	feature: ProjectShowcaseFeature;
	language: Language;
	accent: string;
}) {
	const main = feature.views[0];
	const secondary = feature.views[1];
	if (!main) return null;

	return (
		<div className="relative overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e] px-4 py-8 sm:px-10 sm:py-12">
			<MeshStageBackdrop accent={accent} />

			<div className="relative mx-auto max-w-5xl">
				<div className="overflow-hidden rounded-xl border border-white/20 bg-[#10131b] shadow-[0_32px_90px_-15px_rgba(0,0,0,0.95)]">
					<WindowChrome
						url={main.url ?? "app"}
						theme={main.theme ?? "light"}
					/>
					<img
						src={main.src}
						alt={main.alt[language]}
						loading="lazy"
						className="block h-auto w-full object-cover"
					/>
				</div>

				<div className="mt-6 grid items-end gap-5 lg:relative lg:z-10 lg:-mt-20 lg:grid-cols-[1fr_1.05fr] lg:px-6">
					{secondary && (
						<div className="overflow-hidden rounded-xl border border-white/20 bg-[#10131b] shadow-[0_28px_75px_-12px_rgba(0,0,0,0.95)]">
							<WindowChrome
								url={secondary.url ?? "app"}
								theme={secondary.theme ?? "light"}
							/>
							<img
								src={secondary.src}
								alt={secondary.alt[language]}
								loading="lazy"
								className="block aspect-[16/10] w-full object-cover object-top"
							/>
						</div>
					)}

					{feature.card && (
						<div className={secondary ? "" : "lg:col-span-2 lg:max-w-lg lg:ml-auto"}>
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
	return (
		<div className="space-y-16 sm:space-y-20">
			{features.map((feature, idx) => (
				<Reveal key={feature.id} delayMs={idx * 45}>
					<section aria-labelledby={`feature-${feature.id}`}>
					<div className="max-w-2xl">
						<p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
							06.{idx + 1} / {feature.eyebrow[language]}
						</p>
						<h3
							id={`feature-${feature.id}`}
							className="mt-2 font-sans text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-3xl"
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
							/>
						)}
						{feature.layout === "perspective" && (
							<PerspectiveFeatureStage
								feature={feature}
								language={language}
								accent={accent}
							/>
						)}
						{feature.layout === "closeup" && (
							<CloseupArchitectureStage
								feature={feature}
								language={language}
								accent={accent}
							/>
						)}
					</div>
				</section>
				</Reveal>
			))}
		</div>
	);
}
