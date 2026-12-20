import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "../data/links";
import { projects } from "../data/projects";
import { languageMeta, languageOrder, t, type Language } from "../i18n";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "../lib/mailto";
import { playUiClick } from "../lib/sound";
import { useRouter } from "../router";
import { THEME_LABELS, THEME_ORDER, type ThemePreference } from "../theme";
import { formatDemoHost } from "./ProjectShowcase";

export interface CommandItem {
	id: string;
	group: "demos" | "cases" | "pages" | "actions";
	label: string;
	hint?: string;
	keywords: string;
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

const COMMAND_GROUPS: readonly CommandItem["group"][] = ["demos", "cases", "pages", "actions"];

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
	const [copyFeedback, setCopyFeedback] = useState<"copied" | "copyFailed" | null>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const previousFocusRef = useRef<HTMLElement | null>(null);
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;
	const listboxId = useId();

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
				id: "action-open-email",
				group: "actions",
				label: t(language, "contact.openEmail"),
				hint: CONTACT_EMAIL,
				keywords: "email message contact send",
				run: () => window.location.assign(CONTACT_MAILTO),
			},
			{
				id: "action-copy-email",
				group: "actions",
				label: t(language, copyFeedback ? `action.${copyFeedback}` : "action.copyEmail"),
				hint: CONTACT_EMAIL,
				keywords: "email contact copy mail",
				run: async () => {
					try {
						await navigator.clipboard.writeText(CONTACT_EMAIL);
						setCopyFeedback("copied");
					} catch {
						setCopyFeedback("copyFailed");
					}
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
				id: "action-theme-auto",
				group: "actions",
				label: t(language, "nav.themeAuto"),
				hint: THEME_LABELS[themePreference],
				keywords: "theme auto system default reset tema sistema",
				run: () => onThemeChange("system"),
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
		copyFeedback,
		language,
		navigate,
		onLanguageChange,
		onThemeChange,
		openExternal,
		themePreference,
	]);

	const filtered = useMemo(() => filterCommands(items, query), [items, query]);

	const groupedSections = useMemo(() => {
		const buckets: Record<CommandItem["group"], { item: CommandItem; flatIndex: number }[]> = {
			demos: [],
			cases: [],
			pages: [],
			actions: [],
		};
		filtered.forEach((item, flatIndex) => {
			buckets[item.group].push({ item, flatIndex });
		});
		return COMMAND_GROUPS.map((group) => ({ group, entries: buckets[group] })).filter(
			(section) => section.entries.length > 0,
		);
	}, [filtered]);

	useEffect(() => {
		if (!open) {
			setQuery("");
			setActiveIndex(0);
			setCopyFeedback(null);
			return;
		}
		previousFocusRef.current =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.requestAnimationFrame(() => inputRef.current?.focus());

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				onCloseRef.current();
				return;
			}
			if (event.key !== "Tab" || !panelRef.current) return;

			const focusable = Array.from(
				panelRef.current.querySelectorAll<HTMLElement>(
					"input:not([disabled]), button:not([disabled]):not([tabindex='-1']), a[href], [tabindex]:not([tabindex='-1'])",
				),
			);
			if (focusable.length === 0) return;

			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const active = document.activeElement;

			if (event.shiftKey) {
				if (active === first || !panelRef.current.contains(active)) {
					event.preventDefault();
					last.focus();
				}
			} else if (active === last || !panelRef.current.contains(active)) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", onKeyDown);
			const previousFocus = previousFocusRef.current;
			previousFocusRef.current = null;
			if (previousFocus?.isConnected) {
				previousFocus.focus();
			}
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

	const activeItem = filtered[activeIndex];
	const activeDescendantId = activeItem ? `${listboxId}-${activeItem.id}` : undefined;

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label={t(language, "cmd.placeholder")}
			className="fixed inset-0 z-[120] flex items-start justify-center px-4 pt-[12vh] sm:pt-[14vh]"
		>
			<button
				type="button"
				tabIndex={-1}
				aria-label={t(language, "cmd.close")}
				onClick={onClose}
				className="fixed inset-0 bg-black/55"
			/>

			<div
				ref={panelRef}
				className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-[0_24px_70px_-16px_rgba(0,0,0,0.45)] dark:shadow-[0_32px_90px_-12px_rgba(0,0,0,0.9)]"
			>
				<p className="sr-only" role="status">
					{copyFeedback && t(language, `action.${copyFeedback}`)}
				</p>
				<div className="relative border-b border-border px-4 py-3.5 focus-within:ring-2 focus-within:ring-inset focus-within:ring-accent">
					<div className="relative flex items-center gap-3">
						<input
							ref={inputRef}
							type="text"
							role="combobox"
							aria-label={t(language, "nav.search")}
							aria-expanded={open}
							aria-controls={listboxId}
							aria-autocomplete="list"
							aria-activedescendant={activeDescendantId}
							value={query}
							onChange={(event) => {
								setQuery(event.target.value);
								setActiveIndex(0);
							}}
							onKeyDown={(event) => {
								if (event.key === "ArrowDown") {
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
							className="w-full bg-transparent font-mono text-sm text-foreground placeholder:text-muted focus:outline-none"
						/>
						<button
							type="button"
							onClick={onClose}
							aria-label={t(language, "cmd.close")}
							className="tactile inline-flex min-h-[32px] shrink-0 items-center justify-center rounded-md border border-border bg-foreground/[0.04] px-2.5 py-1 font-mono text-[10px] lowercase text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
						>
							esc
						</button>
					</div>
				</div>

				<div
					id={listboxId}
					role="listbox"
					aria-label={t(language, "cmd.placeholder")}
					className="max-h-[54vh] overflow-y-auto p-2"
				>
					{groupedSections.length === 0 ? (
						<p className="px-3 py-8 text-center font-mono text-xs text-muted">
							{t(language, "cmd.empty")}
						</p>
					) : (
						groupedSections.map(({ group, entries }) => {
							const groupLabelId = `${listboxId}-group-${group}`;
							return (
								/* biome-ignore lint/a11y/useSemanticElements: listbox group is a non-form ARIA group of options */
								<div key={group} role="group" aria-labelledby={groupLabelId} className="mb-2 last:mb-0">
									<p
										id={groupLabelId}
										className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
									>
										{groupLabels[group]}
									</p>
									{entries.map(({ item, flatIndex }) => {
										const selected = flatIndex === activeIndex;
										return (
											<button
												key={item.id}
												id={`${listboxId}-${item.id}`}
												type="button"
												role="option"
												aria-selected={selected}
												onMouseEnter={() => setActiveIndex(flatIndex)}
												onClick={() => execute(item)}
												className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors ${
													selected
														? "bg-foreground/10 text-foreground"
														: "text-foreground/80 hover:bg-foreground/[0.05] hover:text-foreground"
												}`}
											>
												<span className="flex min-w-0 items-center gap-2.5">
													<span className="truncate font-sans text-sm">{item.label}</span>
												</span>
												{item.hint && (
													<span className="max-w-[14rem] shrink-0 truncate font-mono text-[10px] text-muted">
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

				<div className="flex items-center justify-between border-t border-border px-4 py-2 font-mono text-[10px] text-muted">
					<span><kbd>↑</kbd> <kbd>↓</kbd> {t(language, "cmd.hint")}</span>
					<span>esc {t(language, "cmd.close")}</span>
				</div>
			</div>
		</div>
	);
}
