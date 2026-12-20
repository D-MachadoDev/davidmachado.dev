import { t, type Language } from "../i18n";
import { playUiClick } from "../lib/sound";
import { THEME_LABELS, THEME_ORDER, type ThemePreference } from "../theme";

/**
 * The light itself. A real switch: pressing the fixture turns the room dark,
 * pressing it again brings the daylight back, so the lamp is the theme control
 * it already looks like.
 */
export function ThemeLamp({
	lit,
	label,
	onToggle,
	className,
}: {
	lit: boolean;
	label: string;
	onToggle: () => void;
	className?: string;
}) {
	return (
		<button
			type="button"
			onClick={onToggle}
			aria-pressed={lit}
			aria-label={label}
			title={label}
			className={`tactile inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-transparent text-muted transition-colors hover:border-foreground/25 hover:text-foreground ${className ?? ""}`}
		>
			{lit ? (
				<svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
					<circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.5" />
					<path
						d="M10 2.5V4.2M10 15.8V17.5M2.5 10H4.2M15.8 10H17.5M4.7 4.7L5.9 5.9M14.1 14.1L15.3 15.3M15.3 4.7L14.1 5.9M5.9 14.1L4.7 15.3"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
					/>
				</svg>
			) : (
				<svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
					<path
						d="M16.2 12.6A6.5 6.5 0 0 1 7.4 3.8a6.7 6.7 0 1 0 8.8 8.8Z"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinejoin="round"
					/>
				</svg>
			)}
		</button>
	);
}

export function ThemeToggle({
	language,
	preference,
	onChange,
	className,
	inDrawer = false,
}: {
	language: Language;
	preference: ThemePreference;
	onChange: (preference: ThemePreference) => void;
	className?: string;
	inDrawer?: boolean;
}) {
	return (
		<fieldset
			className={`m-0 min-w-0 border-0 p-0 ${className ?? ""}`}
			aria-label={t(language, "nav.theme")}
		>
			{THEME_ORDER.map((value, index) => (
				<span key={value} className="inline-flex items-center">
					{index > 0 && <span className="mx-1.5 text-muted/40">/</span>}
					<button
						type="button"
						onClick={() => {
							playUiClick();
							onChange(value);
						}}
						aria-pressed={value === preference}
						className={`tactile font-mono text-[11px] lowercase transition-colors ${
							inDrawer
								? "inline-flex min-h-[44px] items-center px-1.5"
								: "relative after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-['']"
						} ${
							value === preference
								? "text-foreground"
								: "text-muted hover:text-foreground"
						}`}
					>
						{THEME_LABELS[value]}
					</button>
				</span>
			))}
		</fieldset>
	);
}
