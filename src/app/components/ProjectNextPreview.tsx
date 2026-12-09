import type { Project } from "../data/projects";
import type { Language } from "../i18n";
import { prefetchProjectGallery } from "../lib/prefetch-images";
import { playStardewNav } from "../lib/sound";
import { Link } from "../router";
import { ProjectCover } from "./ProjectCover";
import { ProjectLogo } from "./ProjectLogo";
import { MeshStageBackdrop, ProjectThumbnailMosaic } from "./ProjectShowcase";

export function ProjectNextPreview({
	project,
	language,
}: {
	project: Project;
	language: Language;
}) {
	const shortTitle = project.title.split(" — ")[0];

	return (
		<Link
			href={`/projects/${project.id}`}
			data-project-accent={project.accent}
			onMouseEnter={() => prefetchProjectGallery(project)}
			onFocus={() => prefetchProjectGallery(project)}
			onClick={() => playStardewNav()}
			className="group relative mt-2.5 inline-flex max-w-full items-baseline gap-2.5"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute bottom-full right-0 z-40 mb-6 hidden w-[300px] opacity-0 translate-y-2 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-hover:duration-[250ms] group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:duration-[250ms] motion-reduce:transition-none motion-reduce:translate-y-0 [@media(hover:hover)_and_(pointer:fine)]:md:block"
			>
				<div className="rounded-2xl border border-foreground/15 bg-card p-2 text-left shadow-[0_24px_56px_-14px_rgba(0,0,0,0.45)]">
					<div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-foreground/10 bg-[#07090e]">
						{project.showcase?.[0] ? (
							<div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none">
								<ProjectThumbnailMosaic
									project={project}
									language={language}
									compact
									eager={false}
								/>
							</div>
						) : (
							<div className="relative h-full w-full">
								<MeshStageBackdrop accent={project.accent} />
								<ProjectCover
									project={project}
									className="relative h-full w-full opacity-95 transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
								/>
								<div className="absolute left-3 top-3 flex items-center gap-2">
									<ProjectLogo projectId={project.id} accent={project.accent} size="sm" />
									<span className="font-sans text-xs font-medium text-white drop-shadow">
										{shortTitle}
									</span>
								</div>
							</div>
						)}
					</div>
					<div className="px-1.5 pt-2.5 pb-1">
						<div className="flex items-baseline justify-between gap-3">
							<span className="truncate font-editorial text-lg leading-none text-foreground">
								{shortTitle}
							</span>
							<span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
								{project.year}
							</span>
						</div>
						<p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
							{project.category}
						</p>
					</div>
				</div>
			</div>

			<span className="truncate font-sans text-xl tracking-tight underline-offset-8 decoration-foreground/25 transition-colors group-hover:text-muted group-hover:underline sm:text-3xl">
				{shortTitle}
			</span>
			<span
				aria-hidden="true"
				className="font-mono text-base text-muted transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-foreground sm:text-lg"
			>
				→
			</span>
		</Link>
	);
}
