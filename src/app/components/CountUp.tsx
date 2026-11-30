import { useEffect, useRef, useState } from "react";

/**
 * Animates a metric from 0 to `value` once when scrolled into view,
 * falling back to the final number immediately under `prefers-reduced-motion`.
 */
export function CountUp({ value }: { value: number }) {
	const [display, setDisplay] = useState(value);
	const ref = useRef<HTMLSpanElement | null>(null);
	const animatedRef = useRef(false);

	useEffect(() => {
		if (animatedRef.current) {
			setDisplay(value);
			return;
		}
		if (
			typeof window === "undefined" ||
			typeof IntersectionObserver === "undefined" ||
			window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
		) {
			setDisplay(value);
			return;
		}

		const el = ref.current;
		if (!el) return;

		let raf = 0;
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				animatedRef.current = true;
				observer.disconnect();

				const duration = 680;
				const start = performance.now();
				const tick = (now: number) => {
					const progress = Math.min(1, (now - start) / duration);
					const eased = 1 - (1 - progress) ** 3;
					setDisplay(Math.round(value * eased));
					if (progress < 1) {
						raf = requestAnimationFrame(tick);
					}
				};
				setDisplay(0);
				raf = requestAnimationFrame(tick);
			},
			{ threshold: 0.25 },
		);

		observer.observe(el);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(raf);
		};
	}, [value]);

	return <span ref={ref}>{display.toLocaleString()}</span>;
}
