import { useEffect, useState } from "react";
import { formatMedellinTime } from "../lib/colombia-time";

export function MedellinClock({
	prefix,
	className,
}: {
	prefix?: string;
	className?: string;
}) {
	const [time, setTime] = useState<string | null>(null);

	useEffect(() => {
		const update = () => setTime(formatMedellinTime(new Date()));
		update();
		const id = window.setInterval(update, 30_000);
		return () => window.clearInterval(id);
	}, []);

	const location = prefix ?? "Medellín, Colombia";
	const suffix = time ?? "COT";

	return <span className={className}>{`${location} / ${suffix}`}</span>;
}
