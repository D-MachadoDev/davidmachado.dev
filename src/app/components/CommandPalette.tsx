import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects } from "../data/projects";
import { languageMeta, languageOrder, t, type Language } from "../i18n";
import { CONTACT_EMAIL, GMAIL_COMPOSE_URL } from "../lib/mailto";
import { playUiClick } from "../lib/sound";
import { useRouter } from "../router";
import { THEME_LABELS, THEME_ORDER, type ThemePreference } from "../theme";
import { formatDemoHost, MeshStageBackdrop } from "./ProjectShowcase";

export interface CommandItem {
	id: string;
	group: "demos" | "cases" | "pages" | "actions";
	label: string;
	hint?: string;
	keywords: string;
	badge?: string;
	run: () => void;
}

export function filterCommands(items: CommandItem[], query: string): CommandItem[] {
	const needle = query.trim().toLowerCase();
	if (!needle) return items;
	return items.filter(
		(item) =>
			item.label.toLowerCase().includes(needle) ||
			(item.hint?.toLowerCase().includes(needle) ?? false) ||
			item.keywords.toLowerCase().includes(needle),
	);
}

export function CommandPalette({
	open,
	onClose,
	language,
	onLanguageChange,
	themePreference,
	onThemeChange,
}: {
	open: boolean;
	onClose: () => void;
	language: Language;
	onLanguageChange: (language: Language) => void;
	themePreference: ThemePreference;
	onThemeChange: (preference: ThemePreference) => void;
}) {
	const { navigate } = useRouter();
	const [query, setQuery] = useState("");
	const [activeIndex, setActiveIndex] = useState(0);
	const [copiedEmail, setCopiedEmail] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const openExternal = useCallback((url: string) => {
		window.open(url, "_blank", "noopener,noreferrer");
	}, []);

	const items = useMemo<CommandItem[]>(() => {
		const demoItems: CommandItem[] = projects
			.filter((project) => Boolean(project.link))
			.map((project) => ({
				id: `demo-${project.id}`,
				group: "demos",
				label: `${project.title.split(" — ")[0]} — ${t(language, "projects.demo")}`,
				hint: project.link ? formatDemoHost(project.link) : undefined,
				badge: t(language, "projects.liveBadge"),
				keywords: `${project.title} ${project.tags.join(" ")} live demo`,
				run: () => {
					if (project.link) openExternal(project.link);
				},
			}));

		const caseItems: CommandItem[] = projects.map((project) => ({
			id: `case-${project.id}`,
			group: "cases",
			label: project.title,
			hint: project.category,
			keywords: `${project.id} ${project.tags.join(" ")} ${project.summary[language]}`,
			run: () => navigate(`/projects/${project.id}`),
		}));

		const pageItems: CommandItem[] = [
			{
				id: "page-home",
				group: "pages",
				label: `~ ${t(language, "nav.pond")}`,
				hint: "/",
				keywords: "home pond start ascii",
				run: () => navigate("/"),
			},
			{
				id: "page-projects",
				group: "pages",
				label: `# ${t(language, "nav.projects")}`,
				hint: "/projects",
				keywords: "projects work portfolio demos",
				run: () => navigate("/projects"),
			},
			{
				id: "page-gallery",
				group: "pages",
				label: `* ${t(language, "nav.gallery")}`,
				hint: "/gallery",
				keywords: "gallery certifications credentials",
				run: () => navigate("/gallery"),
			},
			{
				id: "page-about",
				group: "pages",
				label: `? ${t(language, "nav.about")}`,
				hint: "/about",
				keywords: "about experience skills bio cv",
				run: () => navigate("/about"),
			},
		];

		const nextTheme =
			THEME_ORDER[(THEME_ORDER.indexOf(themePreference) + 1) % THEME_ORDER.length];
		const nextLanguage =
			languageOrder[(languageOrder.indexOf(language) + 1) % languageOrder.length];

		const actionItems: CommandItem[] = [
			{
				id: "action-open-gmail",
				group: "actions",
				label: t(language, "contact.openGmail"),
				hint: CONTACT_EMAIL,
				keywords: "gmail email message contact send",
				run: () => openExternal(GMAIL_COMPOSE_URL),
			},
			{
				id: "action-copy-email",
				group: "actions",
				label: copiedEmail ? t(language, "action.copied") : t(language, "action.copyEmail"),
				hint: CONTACT_EMAIL,
				keywords: "email contact copy mail",
				run: () => {
					navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => undefined);
					setCopiedEmail(true);
				},
			},
			{
				id: "action-cv",
				group: "actions",
				label: t(language, "about.downloadCv"),
				hint: "PDF",
				keywords: "cv resume pdf download",
				run: () => openExternal(CV_URL),
			},
			{
				id: "action-github",
				group: "actions",
				label: "GitHub — D-MachadoDev",
				hint: "github.com/D-MachadoDev",
				keywords: "github repos code source",
				run: () => openExternal(GITHUB_URL),
			},
			{
				id: "action-linkedin",
				group: "actions",
				label: "LinkedIn",
				hint: "linkedin.com/in/david-machado",
				keywords: "linkedin profile",
				run: () => openExternal(LINKEDIN_URL),
			},
			{
				id: "action-theme",
				group: "actions",
				label: `${t(language, "nav.theme")} → ${THEME_LABELS[nextTheme]}`,
				hint: THEME_LABELS[themePreference],
				keywords: "theme dark light auto mode",
				run: () => onThemeChange(nextTheme),
			},
			{
				id: "action-lang",
				group: "actions",
				label: `${t(language, "nav.language")} → ${languageMeta[nextLanguage].native}`,
				hint: nextLanguage,
				keywords: "language english spanish portuguese i18n",
				run: () => onLanguageChange(nextLanguage),
			},
		];

		return [...demoItems, ...caseItems, ...pageItems, ...actionItems];
	}, [
		copiedEmail,
		language,
		navigate,
		onLanguageChange,
		onThemeChange,
		openExternal,
		themePreference,
	]);

	const filtered = useMemo(() => filterCommands(items, query), [items, query]);

	useEffect(() => {
		if (!open) {
			setQuery("");
			setActiveIndex(0);
			setCopiedEmail(false);
			return;
		}
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.requestAnimationFrame(() => inputRef.current?.focus());

		return () => {
			document.body.style.overflow = previousOverflow;
		};
	}, [open]);

	useEffect(() => {
		setActiveIndex((current) =>
			filtered.length === 0 ? 0 : Math.min(current, filtered.length - 1),
		);
	}, [filtered.length]);

	const execute = useCallback(
		(item: CommandItem) => {
			playUiClick();
			item.run();
			if (item.id !== "action-copy-email") {
				onClose();
			}
		},
		[onClose],
	);

	if (!open) return null;

	const groupLabels: Record<CommandItem["group"], string> = {
		demos: t(language, "cmd.groupDemos"),
		cases: t(language, "cmd.groupCases"),
		pages: t(language, "cmd.groupPages"),
		actions: t(language, "cmd.groupActions"),
	};

	const groups: CommandItem["group"][] = ["demos", "cases", "pages", "actions"];

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label={t(language, "cmd.placeholder")}
			className="fixed inset-0 z-[120] flex items-start justify-center px-4 pt-[12vh] sm:pt-[14vh]"
		>
			<button
				type="button"
				aria-label={t(language, "cmd.close")}
				onClick={onClose}
				className="cmd-backdrop-enter fixed inset-0 bg-black/60 backdrop-blur-sm"
			/>

			<div className="cmd-panel-enter relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-white/15 bg-[#0b0d14] text-white shadow-[0_32px_90px_-12px_rgba(0,0,0,0.95)]">
				<div className="relative overflow-hidden border-b border-white/10 px-4 py-3.5">
					<MeshStageBackdrop accent="#3B82F6" />
					<div className="relative flex items-center gap-3">
						<span className="font-mono text-xs text-white/60">⌘K</span>
						<input
							ref={inputRef}
							type="text"
							value={query}
							onChange={(event) => {
								setQuery(event.target.value);
								setActiveIndex(0);
							}}
							onKeyDown={(event) => {
								if (event.key === "Escape") {
									event.preventDefault();
									onClose();
								} else if (event.key === "ArrowDown") {
									event.preventDefault();
									setActiveIndex((prev) =>
										filtered.length === 0 ? 0 : (prev + 1) % filtered.length,
									);
								} else if (event.key === "ArrowUp") {
									event.preventDefault();
									setActiveIndex((prev) =>
										filtered.length === 0
											? 0
											: (prev - 1 + filtered.length) % filtered.length,
									);
								} else if (event.key === "Enter" && filtered[activeIndex]) {
									event.preventDefault();
									execute(filtered[activeIndex]);
								}
							}}
							placeholder={t(language, "cmd.placeholder")}
							className="w-full bg-transparent font-mono text-sm text-white placeholder:text-white/45 focus:outline-none"
						/>
						<button
							type="button"
							onClick={onClose}
							className="rounded border border-white/15 bg-black/35 px-2 py-0.5 font-mono text-[10px] lowercase text-white/70 transition-colors hover:text-white"
						>
							esc
						</button>
					</div>
				</div>

				<div className="max-h-[54vh] overflow-y-auto p-2">
					{filtered.length === 0 ? (
						<p className="px-3 py-8 text-center font-mono text-xs text-white/55">
							{t(language, "cmd.empty")}
						</p>
					) : (
						groups.map((group) => {
							const groupItems = filtered.filter((item) => item.group === group);
							if (groupItems.length === 0) return null;
							return (
								<div key={group} className="mb-2 last:mb-0">
									<p className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
										{groupLabels[group]}
									</p>
									{groupItems.map((item) => {
										const flatIndex = filtered.indexOf(item);
										const selected = flatIndex === activeIndex;
										return (
											<button
												key={item.id}
												type="button"
												onMouseEnter={() => setActiveIndex(flatIndex)}
												onClick={() => execute(item)}
												className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
													selected ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/5"
												}`}
											>
												<span className="flex min-w-0 items-center gap-2.5">
													{item.badge && (
														<span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] uppercase text-emerald-300">
															<span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
															{item.badge}
														</span>
													)}
													<span className="truncate font-sans text-sm">{item.label}</span>
												</span>
												{item.hint && (
													<span className="max-w-[14rem] shrink-0 truncate font-mono text-[10px] text-white/45">
														{item.hint}
													</span>
												)}
											</button>
										);
									})}
								</div>
							);
						})
					)}
				</div>

				<div className="flex items-center justify-between border-t border-white/10 px-4 py-2 font-mono text-[10px] text-white/45">
					<span>↑↓ {t(language, "cmd.hint")} · ↵ open</span>
					<span>esc {t(language, "cmd.close")}</span>
				</div>
			</div>
		</div>
	);
}
