interface TechSpec {
	id: string;
	label: string;
	detail?: string;
}

const ICON_COMMON = {
	viewBox: "0 0 24 24",
	fill: "none",
	className: "h-full w-full",
	"aria-hidden": true as const,
};

function renderTechSvg(id: string) {
	switch (id) {
		case "dotnet":
			return (
				<svg {...ICON_COMMON}>
					<title>.NET</title>
					<rect x="2" y="2" width="20" height="20" rx="5" fill="#512BD4" />
					<path
						d="M7 15.5V8.5L11.5 15.5V8.5M14.5 15.5V8.5H18M14.5 12H17.2"
						stroke="#FFFFFF"
						strokeWidth="1.7"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			);
		case "csharp":
			return (
				<svg {...ICON_COMMON}>
					<title>C#</title>
					<path
						d="M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5Z"
						fill="#68217A"
					/>
					<path
						d="M12.2 9.4A3 3 0 1 0 12.2 14.6M15.4 10.3V13.7M17.2 10.3V13.7M14.6 11.4H18M14.6 12.7H18"
						stroke="#FFFFFF"
						strokeWidth="1.5"
						strokeLinecap="round"
					/>
				</svg>
			);
		case "typescript":
			return (
				<svg {...ICON_COMMON}>
					<title>TypeScript</title>
					<rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
					<path
						d="M6.8 11.2H11.6M9.2 11.2V17.4M17.3 12C16.8 11.3 15.9 11 15 11C13.9 11 13.1 11.6 13.1 12.5C13.1 13.4 13.9 13.8 15.2 14.1C16.5 14.4 17.4 14.9 17.4 16C17.4 17 16.5 17.6 15.2 17.6C14.1 17.6 13.3 17.2 12.7 16.5"
						stroke="#FFFFFF"
						strokeWidth="1.7"
						strokeLinecap="round"
					/>
				</svg>
			);
		case "react":
			return (
				<svg {...ICON_COMMON}>
					<title>React</title>
					<circle cx="12" cy="12" r="2" fill="#38BDF8" />
					<ellipse
						cx="12"
						cy="12"
						rx="9.5"
						ry="3.8"
						stroke="#38BDF8"
						strokeWidth="1.5"
					/>
					<ellipse
						cx="12"
						cy="12"
						rx="9.5"
						ry="3.8"
						transform="rotate(60 12 12)"
						stroke="#38BDF8"
						strokeWidth="1.5"
					/>
					<ellipse
						cx="12"
						cy="12"
						rx="9.5"
						ry="3.8"
						transform="rotate(120 12 12)"
						stroke="#38BDF8"
						strokeWidth="1.5"
					/>
				</svg>
			);
		case "postgresql":
			return (
				<svg {...ICON_COMMON}>
					<title>PostgreSQL</title>
					<ellipse cx="12" cy="6.8" rx="6.5" ry="2.6" stroke="#336791" strokeWidth="1.8" />
					<path
						d="M5.5 6.8V16.8C5.5 18.2 8.4 19.4 12 19.4C15.6 19.4 18.5 18.2 18.5 16.8V6.8"
						stroke="#336791"
						strokeWidth="1.8"
					/>
					<path
						d="M5.5 11.8C5.5 13.2 8.4 14.4 12 14.4C15.6 14.4 18.5 13.2 18.5 11.8"
						stroke="#60A5FA"
						strokeWidth="1.5"
					/>
				</svg>
			);
		case "docker":
			return (
				<svg {...ICON_COMMON}>
					<title>Docker</title>
					<path
						d="M4 13.2H18.5C19.6 13.2 20.6 12.2 20.8 11C19.5 10.8 18.9 11.3 18.4 11.8H4C4 16 6.8 18.8 11.5 18.8C16 18.8 18.8 16.2 19.6 13.2"
						stroke="#0EA5E9"
						strokeWidth="1.6"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<rect x="6" y="9.2" width="2.5" height="2.2" fill="#38BDF8" />
					<rect x="9.3" y="9.2" width="2.5" height="2.2" fill="#38BDF8" />
					<rect x="12.6" y="9.2" width="2.5" height="2.2" fill="#38BDF8" />
					<rect x="9.3" y="6.3" width="2.5" height="2.2" fill="#0284C7" />
				</svg>
			);
		case "cloudflare":
			return (
				<svg {...ICON_COMMON}>
					<title>Cloudflare</title>
					<path
						d="M7 17H17.2C18.9 17 20.2 15.7 20.2 14.1C20.2 12.6 19.1 11.4 17.6 11.2C17.1 8.5 14.8 6.5 12 6.5C9.3 6.5 7 8.4 6.4 11C4.9 11.3 3.8 12.6 3.8 14.1C3.8 15.7 5.2 17 7 17Z"
						fill="#F97316"
						fillOpacity="0.2"
						stroke="#F97316"
						strokeWidth="1.7"
						strokeLinejoin="round"
					/>
				</svg>
			);
		case "githubactions":
			return (
				<svg {...ICON_COMMON}>
					<title>GitHub Actions</title>
					<circle cx="8" cy="7" r="2.2" stroke="#3B82F6" strokeWidth="1.7" />
					<circle cx="16" cy="17" r="2.2" stroke="#10B981" strokeWidth="1.7" />
					<circle cx="16" cy="7" r="2.2" stroke="#60A5FA" strokeWidth="1.7" />
					<path
						d="M8 9.4V13.5C8 15.4 9.5 17 11.5 17H13.6"
						stroke="#94A3B8"
						strokeWidth="1.6"
						strokeLinecap="round"
					/>
				</svg>
			);
		case "ai":
			return (
				<svg {...ICON_COMMON}>
					<title>Applied AI</title>
					<path
						d="M12 3.5L13.9 8.7L19 10.6L13.9 12.5L12 17.7L10.1 12.5L5 10.6L10.1 8.7L12 3.5Z"
						stroke="#06B6D4"
						strokeWidth="1.7"
						strokeLinejoin="round"
					/>
					<circle cx="17.8" cy="17.2" r="1.6" fill="#38BDF8" />
				</svg>
			);
		case "sqlite":
			return (
				<svg {...ICON_COMMON}>
					<title>SQLite / D1</title>
					<rect
						x="4.5"
						y="4"
						width="15"
						height="16"
						rx="3"
						stroke="#6366F1"
						strokeWidth="1.7"
					/>
					<path
						d="M8 9.2H16M8 12.6H16M8 16H13"
						stroke="#818CF8"
						strokeWidth="1.6"
						strokeLinecap="round"
					/>
				</svg>
			);
		case "hangfire":
			return (
				<svg {...ICON_COMMON}>
					<title>Hangfire</title>
					<circle cx="12" cy="12" r="8" stroke="#EAB308" strokeWidth="1.7" />
					<path
						d="M12 7.5V12.2L15.2 14"
						stroke="#FACC15"
						strokeWidth="1.8"
						strokeLinecap="round"
					/>
				</svg>
			);
		case "powerbi":
			return (
				<svg {...ICON_COMMON}>
					<title>Power BI & ETL</title>
					<rect x="4.5" y="13" width="3.5" height="6.5" rx="1" fill="#F59E0B" />
					<rect x="10.2" y="9" width="3.5" height="10.5" rx="1" fill="#FBBF24" />
					<rect x="16" y="4.5" width="3.5" height="15" rx="1" fill="#FDE68A" />
				</svg>
			);
		case "vitest":
			return (
				<svg {...ICON_COMMON}>
					<title>Testing</title>
					<path
						d="M6.5 12.6L10.2 16.3L17.8 8.3"
						stroke="#10B981"
						strokeWidth="2.1"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<circle cx="12" cy="12" r="9" stroke="#10B981" strokeOpacity="0.35" strokeWidth="1.5" />
				</svg>
			);
		default:
			return (
				<svg {...ICON_COMMON}>
					<title>{id}</title>
					<circle cx="12" cy="12" r="7" stroke="#94A3B8" strokeWidth="1.6" />
				</svg>
			);
	}
}

const TAG_MAP: Record<string, TechSpec> = {
	".net 10": { id: "dotnet", label: ".NET 10", detail: "Backend runtime & CQRS" },
	"c#": { id: "csharp", label: "C#", detail: "Domain logic & APIs" },
	typescript: { id: "typescript", label: "TypeScript", detail: "Strict full-stack TS" },
	react: { id: "react", label: "React", detail: "SPA interfaces" },
	"react 19": { id: "react", label: "React 19", detail: "Modern UI & SSR" },
	postgresql: { id: "postgresql", label: "PostgreSQL", detail: "Transactional SQL" },
	docker: { id: "docker", label: "Docker", detail: "Multi-container setups" },
	"github actions": { id: "githubactions", label: "GitHub Actions", detail: "Automated CI/CD" },
	"cloudflare pages": { id: "cloudflare", label: "Cloudflare Pages", detail: "Edge compute" },
	"d1 (sqlite)": { id: "sqlite", label: "D1 SQLite", detail: "Edge SQL + locks" },
	r2: { id: "cloudflare", label: "Cloudflare R2", detail: "Object storage" },
	queues: { id: "cloudflare", label: "Queues", detail: "Async workers" },
	hangfire: { id: "hangfire", label: "Hangfire", detail: "Scheduled jobs" },
	"applied ai": { id: "ai", label: "Applied AI", detail: "Schema-constrained LLM" },
	"structured output": { id: "ai", label: "Structured Output", detail: "Cited JSON" },
	ai: { id: "ai", label: "Hybrid AI", detail: "Deterministic guardrails" },
	"power bi": { id: "powerbi", label: "Power BI", detail: "Dimensional BI" },
	"sql / etl": { id: "postgresql", label: "SQL / ETL", detail: "Star schema" },
};

export function resolveTechSpecs(tags: string[]): TechSpec[] {
	const seen = new Set<string>();
	const resolved: TechSpec[] = [];

	for (const raw of tags) {
		const spec = TAG_MAP[raw.trim().toLowerCase()];
		if (!spec || seen.has(spec.id)) continue;
		seen.add(spec.id);
		resolved.push(spec);
	}

	return resolved;
}

export function TechBadgeIcon({
	id,
	label,
	className = "h-4 w-4",
}: {
	id: string;
	label: string;
	className?: string;
}) {
	return (
		<span className={`inline-flex shrink-0 items-center justify-center ${className}`} title={label}>
			{renderTechSvg(id)}
		</span>
	);
}

/**
 * Overlapping circular stack icons rendered cleanly on every ProjectCard footer.
 */
export function ProjectStackIcons({
	tags,
	maxVisible = 5,
}: {
	tags: string[];
	maxVisible?: number;
}) {
	const specs = resolveTechSpecs(tags);
	if (specs.length === 0) return null;

	const visible = specs.slice(0, maxVisible);
	const remaining = Math.max(0, specs.length - visible.length);

	return (
		<div className="flex items-center">
			<span className="sr-only">Tech stack: {tags.join(", ")}</span>
			<div className="flex items-center -space-x-2">
				{visible.map((spec) => (
					<span
						key={spec.id}
						title={spec.detail ? `${spec.label} — ${spec.detail}` : spec.label}
						className="tactile inline-flex h-7 w-7 items-center justify-center rounded-full border border-foreground/15 bg-card p-1 ring-2 ring-background hover:z-10 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5"
					>
						{renderTechSvg(spec.id)}
					</span>
				))}
				{remaining > 0 && (
					<span
						title={tags.slice(maxVisible).join(", ")}
						className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-foreground/15 bg-card font-mono text-[9px] text-muted ring-2 ring-background"
					>
						+{remaining}
					</span>
				)}
			</div>
		</div>
	);
}
