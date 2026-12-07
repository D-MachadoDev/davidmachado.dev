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

export function TechCarousel() {
	const repeated = [...STACK_CAROUSEL_ITEMS, ...STACK_CAROUSEL_ITEMS];

	return (
		<section className="mt-6 max-w-xl" aria-label="Tech stack">
			<div
				className="tech-marquee-viewport relative overflow-hidden"
				style={{
					maskImage:
						"linear-gradient(to right, transparent, black 2%, black 98%, transparent)",
					WebkitMaskImage:
						"linear-gradient(to right, transparent, black 2%, black 98%, transparent)",
				}}
			>
				<div
					className="tech-marquee-track flex w-max items-center gap-2.5 py-0.5 pl-4"
					style={{ animationDelay: "1.5s" }}
				>
					{repeated.map((item, index) => {
						const duplicate = index >= STACK_CAROUSEL_ITEMS.length;
						return (
							<span
								key={`${item.id}-${index}`}
								aria-hidden={duplicate || undefined}
								title={`${item.label} — ${item.detail}`}
								className="group/tech inline-flex shrink-0 items-center gap-2 rounded-full border border-foreground/12 bg-card/95 px-3 py-1.5 font-mono text-[11px] text-foreground/85 transition-[border-color,color] duration-150 hover:border-accent/45 hover:text-foreground"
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
		</section>
	);
}
