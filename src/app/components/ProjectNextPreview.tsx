import type { Project } from "../data/projects";
import type { Language } from "../i18n";
import { prefetchProjectGallery } from "../lib/prefetch-images";
import { playStardewNav } from "../lib/sound";
import { Link } from "../router";

export function ProjectNextPreview({
	project,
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
			<span className="truncate font-sans text-xl tracking-tight underline-offset-8 decoration-foreground/25 transition-colors group-hover:text-muted group-hover:underline sm:text-3xl">
				{shortTitle}
			</span>
		</Link>
	);
}
