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
		const update = () => setTime(formatMedellinTime());
		update();
		const id = window.setInterval(update, 30_000);
		return () => window.clearInterval(id);
	}, []);

	return (
		<span className={className}>
			{prefix ?? "Medellín, Colombia"} · {time ? `${time} (utc-5)` : "utc-5"}
		</span>
	);
}
