interface ProjectLogoProps {
	projectId: string;
	accent?: string;
	size?: "sm" | "md" | "lg";
	className?: string;
}

const sizeClasses: Record<NonNullable<ProjectLogoProps["size"]>, string> = {
	sm: "h-7 w-7",
	md: "h-8 w-8",
	lg: "h-10 w-10",
};

/**
 * Brand logo marks crafted from each product's visual identity rather than
 * falling back to generic initial tiles.
 */
export function ProjectLogo({
	projectId,
	accent = "#3B82F6",
	size = "sm",
	className,
}: ProjectLogoProps) {
	const boxClass = [
		"relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/20 shadow-md",
		sizeClasses[size],
		className,
	]
		.filter(Boolean)
		.join(" ");

	switch (projectId) {
		case "zentric":
			return (
				<span
					aria-hidden="true"
					className={boxClass}
					style={{
						backgroundColor: "#0C0F16",
						boxShadow: `0 0 22px ${accent}50`,
					}}
				>
					<svg viewBox="0 0 40 40" className="h-[72%] w-[72%]" fill="none" aria-hidden="true">
						<title>Zentric</title>
						<path
							d="M9.5 10.5H29L11 29.5H30.5"
							stroke="#F8FAFC"
							strokeWidth="3.6"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<circle cx="9.5" cy="10.5" r="3.4" fill="#2DD4BF" />
						<circle cx="30.5" cy="10.5" r="3.4" fill="#2DD4BF" />
						<circle cx="9.5" cy="29.5" r="3.4" fill="#2DD4BF" />
						<circle cx="30.5" cy="29.5" r="3.4" fill="#2DD4BF" />
					</svg>
				</span>
			);

		case "faroo":
			return (
				<span
					aria-hidden="true"
					className={boxClass}
					style={{
						backgroundColor: "#141413",
						borderColor: "rgba(196, 160, 40, 0.38)",
						boxShadow: `0 0 22px ${accent}48`,
					}}
				>
					<svg viewBox="0 0 48 48" className="h-[82%] w-[82%]" fill="none" aria-hidden="true">
						<title>Faroo</title>
						<line
							x1="16"
							y1="21"
							x2="32"
							y2="21"
							stroke="#C4A028"
							strokeWidth="2"
							strokeOpacity="0.45"
						/>
						<line
							x1="16"
							y1="27"
							x2="32"
							y2="27"
							stroke="#C4A028"
							strokeWidth="2"
							strokeOpacity="0.45"
						/>
						<circle cx="18" cy="24" r="9.5" stroke="#C4A028" strokeWidth="3" />
						<circle
							cx="18"
							cy="24"
							r="5"
							stroke="#E5B82C"
							strokeWidth="1.2"
							strokeOpacity="0.85"
						/>
						<circle cx="18" cy="24" r="2.6" fill="#FFF2B2" />
						<circle cx="30" cy="24" r="9.5" stroke="#C4A028" strokeWidth="3" />
						<circle
							cx="30"
							cy="24"
							r="5"
							stroke="#E5B82C"
							strokeWidth="1.2"
							strokeOpacity="0.85"
						/>
						<circle cx="30" cy="24" r="2.6" fill="#FFF2B2" />
					</svg>
				</span>
			);

		case "negozio":
			return (
				<span
					aria-hidden="true"
					className={boxClass}
					style={{
						background: "linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)",
						boxShadow: `0 0 22px ${accent}55`,
					}}
				>
					<svg viewBox="0 0 40 40" className="h-[68%] w-[68%]" fill="none" aria-hidden="true">
						<title>Negozio</title>
						<path
							d="M11 30V10H15.8L25.2 24.4V10H29.5V30H24.7L15.3 15.6V30H11Z"
							fill="#FFFFFF"
						/>
					</svg>
				</span>
			);

		case "traza-ai":
			return (
				<span
					aria-hidden="true"
					className={boxClass}
					style={{
						background: "linear-gradient(140deg, #07131E 0%, #0C2338 100%)",
						borderColor: "rgba(56, 189, 248, 0.35)",
						boxShadow: `0 0 22px ${accent}52`,
					}}
				>
					<svg viewBox="0 0 40 40" className="h-[74%] w-[74%]" fill="none" aria-hidden="true">
						<title>Traza AI</title>
						<path
							d="M9 13H24M16.5 13V29"
							stroke="#F8FAFC"
							strokeWidth="3.3"
							strokeLinecap="round"
						/>
						<path
							d="M23 26.5L26.5 29.5L32.5 20.5"
							stroke="#38BDF8"
							strokeWidth="3.1"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<circle cx="29.5" cy="12" r="2.6" fill="#38BDF8" />
					</svg>
				</span>
			);

		case "chefnutri":
			return (
				<span
					aria-hidden="true"
					className={boxClass}
					style={{
						background: "linear-gradient(140deg, #1E1108 0%, #3A1C0A 100%)",
						borderColor: "rgba(249, 115, 22, 0.4)",
						boxShadow: `0 0 22px ${accent}48`,
					}}
				>
					<svg viewBox="0 0 40 40" className="h-[74%] w-[74%]" fill="none" aria-hidden="true">
						<title>ChefNutri</title>
						<circle
							cx="20"
							cy="20"
							r="11"
							stroke="#FB923C"
							strokeWidth="2.4"
							strokeDasharray="48 16"
							strokeLinecap="round"
						/>
						<path
							d="M15 24C15 17.5 19.5 13.5 26 13.5C26 20 22.5 25 15 24Z"
							fill="#FDBA74"
						/>
					</svg>
				</span>
			);

		case "retail-analytics":
			return (
				<span
					aria-hidden="true"
					className={boxClass}
					style={{
						background: "linear-gradient(140deg, #09131D 0%, #0E2235 100%)",
						borderColor: "rgba(14, 165, 233, 0.38)",
						boxShadow: `0 0 22px ${accent}48`,
					}}
				>
					<svg viewBox="0 0 40 40" className="h-[72%] w-[72%]" fill="none" aria-hidden="true">
						<title>Retail Analytics</title>
						<rect x="9" y="21" width="5" height="9" rx="1.5" fill="#7DD3FC" />
						<rect x="17.5" y="15.5" width="5" height="14.5" rx="1.5" fill="#38BDF8" />
						<rect x="26" y="10" width="5" height="20" rx="1.5" fill="#0284C7" />
					</svg>
				</span>
			);

		default:
			return (
				<span
					aria-hidden="true"
					className={`${boxClass} bg-black/60 font-mono text-[11px] font-semibold text-white`}
					style={{ boxShadow: `0 0 20px ${accent}50` }}
				>
					{projectId.slice(0, 1).toUpperCase()}
				</span>
			);
	}
}
