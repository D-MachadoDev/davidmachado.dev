import { useState } from "react";
import { t, type Language } from "../i18n";
import { playUiClick } from "../lib/sound";
import { TechBadgeIcon } from "./TechIcons";

const STACK_CAROUSEL_ITEMS = [
	{ id: "dotnet", label: ".NET 10", detail: "Hexagonal & CQRS" },
	{ id: "csharp", label: "C#", detail: "Domain-Driven Design" },
	{ id: "typescript", label: "TypeScript", detail: "Strict Full-Stack" },
	{ id: "postgresql", label: "PostgreSQL", detail: "ACID & Migrations" },
	{ id: "react", label: "React 19", detail: "Vite & TypeScript" },
	{ id: "docker", label: "Docker", detail: "Containerized Ops" },
	{ id: "cloudflare", label: "Cloudflare", detail: "Workers, D1 & R2" },
	{ id: "hangfire", label: "Hangfire", detail: "Recurring Jobs" },
	{ id: "githubactions", label: "GitHub Actions", detail: "Automated CI/CD" },
	{ id: "vitest", label: "xUnit / Vitest", detail: "592+ Automated Tests" },
];

export function TechCarousel({ language = "en" }: { language?: Language }) {
	const [paused, setPaused] = useState(false);
	const repeated = [...STACK_CAROUSEL_ITEMS, ...STACK_CAROUSEL_ITEMS];
	const toggleLabel = t(language, paused ? "projects.resumeRotation" : "projects.pauseRotation");

	return (
		<section className="mt-6 max-w-xl" aria-label={t(language, "a11y.techStack")}>
			<div className="flex items-center gap-2">
				<div
					className="tech-marquee-viewport relative min-w-0 flex-1 overflow-hidden"
					style={{
						maskImage:
							"linear-gradient(to right, transparent, black 2%, black 98%, transparent)",
						WebkitMaskImage:
							"linear-gradient(to right, transparent, black 2%, black 98%, transparent)",
					}}
				>
					<div
						className="tech-marquee-track flex w-max items-center gap-2.5 py-0.5 pl-4"
						style={{
							animationDelay: "1.5s",
							animationPlayState: paused ? "paused" : undefined,
						}}
					>
						{repeated.map((item, index) => {
							const duplicate = index >= STACK_CAROUSEL_ITEMS.length;
							return (
								<span
									key={`${item.id}-${index}`}
									aria-hidden={duplicate || undefined}
									title={`${item.label} — ${item.detail}`}
									className="group/tech inline-flex shrink-0 items-center gap-2 rounded-full border border-foreground/12 bg-card/95 py-1.5 ps-2.5 pe-3 font-mono text-[11px] text-foreground/85 transition-[border-color,color] duration-150 hover:border-accent/45 hover:text-foreground"
								>
									<TechBadgeIcon
										id={item.id}
										label={item.label}
										className="h-3.5 w-3.5 opacity-85 transition-opacity duration-150 group-hover/tech:opacity-100"
									/>
									<span>{item.label}</span>
								</span>
							);
						})}
					</div>
				</div>

				<button
					type="button"
					onClick={() => {
						playUiClick();
						setPaused((prev) => !prev);
					}}
					aria-pressed={paused}
					aria-label={toggleLabel}
					title={toggleLabel}
					className="tactile relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-foreground/12 bg-card/95 text-muted transition-colors hover:border-foreground/35 hover:text-foreground after:absolute after:-inset-2 after:content-['']"
				>
					{paused ? (
						<svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden="true">
							<path d="M3.5 2.5L9.5 6L3.5 9.5V2.5Z" />
						</svg>
					) : (
						<svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden="true">
							<rect x="3" y="2.5" width="2" height="7" rx="0.5" />
							<rect x="7" y="2.5" width="2" height="7" rx="0.5" />
						</svg>
					)}
				</button>
			</div>
		</section>
	);
}
