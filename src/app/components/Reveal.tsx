import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

export type RevealVariant = "rise" | "scale" | "fade";

/**
 * Scroll-triggered compositor reveal (`opacity` + `transform`).
 * Starts visible for SSR/prerender and immediately hides only below-the-fold
 * blocks after hydration so crawlers and tests always see complete content.
 */
export function Reveal({
	children,
	className,
	delayMs = 0,
	variant = "rise",
}: {
	children: ReactNode;
	className?: string;
	delayMs?: number;
	variant?: RevealVariant;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const [state, setState] = useState<"visible" | "hidden">("visible");

	useEffect(() => {
		const node = ref.current;
		if (!node) return;

		if (
			typeof window === "undefined" ||
			typeof IntersectionObserver === "undefined" ||
			window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
		) {
			setState("visible");
			return;
		}

		const rect = node.getBoundingClientRect();
		const alreadyInView = rect.top < window.innerHeight * 0.92;
		if (alreadyInView) {
			setState("visible");
			return;
		}

		setState("hidden");

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setState("visible");
						observer.disconnect();
					}
				}
			},
			{ threshold: 0.02, rootMargin: "0px 0px -32px 0px" },
		);

		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			data-state={state}
			data-variant={variant}
			style={{ "--reveal-delay": `${delayMs}ms` } as CSSProperties}
			className={["reveal-block", className].filter(Boolean).join(" ")}
		>
			{children}
		</div>
	);
}
