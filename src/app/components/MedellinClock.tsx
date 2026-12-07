import { useEffect, useState } from "react";
import { isLanguage, type Language } from "../i18n";
import { formatMedellinTime } from "../lib/colombia-time";
import { getPlanetTheme } from "../lib/planet-theme";

interface ClockState {
	time: string;
	planetSymbol: string;
	planetName: string;
}

export function MedellinClock({
	prefix,
	className,
	language,
}: {
	prefix?: string;
	className?: string;
	language?: Language;
}) {
	const [clock, setClock] = useState<ClockState | null>(null);

	useEffect(() => {
		const update = () => {
			const now = new Date();
			const planet = getPlanetTheme(now);
			const docLang = typeof document !== "undefined" ? document.documentElement.lang : "";
			const lang: Language = language ?? (isLanguage(docLang) ? docLang : "en");
			setClock({
				time: formatMedellinTime(now),
				planetSymbol: planet.symbol,
				planetName: planet.name[lang],
			});
		};
		update();
		const id = window.setInterval(update, 30_000);
		return () => window.clearInterval(id);
	}, [language]);

	const location = prefix ?? "Medellín, Colombia";
	const suffix = clock
		? `${clock.time} (utc-5) · ${clock.planetSymbol} ${clock.planetName}`
		: "utc-5";

	return <span className={className}>{`${location} · ${suffix}`}</span>;
}
