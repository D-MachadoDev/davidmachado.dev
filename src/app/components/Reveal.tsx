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

		const motionQuery =
			typeof window !== "undefined" && typeof window.matchMedia === "function"
				? window.matchMedia("(prefers-reduced-motion: reduce)")
				: null;

		if (
			typeof window === "undefined" ||
			typeof IntersectionObserver === "undefined" ||
			motionQuery?.matches
		) {
			setState("visible");
			return;
		}

		let decidedInitial = false;
		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[entries.length - 1];
				if (!entry) return;

				if (!decidedInitial) {
					decidedInitial = true;
					const viewportHeight = entry.rootBounds?.height ?? window.innerHeight;
					if (entry.isIntersecting || entry.boundingClientRect.top < viewportHeight * 0.92) {
						setState("visible");
						observer.disconnect();
						return;
					}
					setState("hidden");
					return;
				}

				if (entry.isIntersecting) {
					setState("visible");
					observer.disconnect();
				}
			},
			{ threshold: 0.02, rootMargin: "0px 0px -32px 0px" },
		);

		const onMotionChange = () => {
			if (motionQuery?.matches) {
				setState("visible");
				observer.disconnect();
			}
		};

		observer.observe(node);
		motionQuery?.addEventListener("change", onMotionChange);
		return () => {
			observer.disconnect();
			motionQuery?.removeEventListener("change", onMotionChange);
		};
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
