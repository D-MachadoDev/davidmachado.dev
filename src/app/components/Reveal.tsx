import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

export type RevealVariant = "rise" | "scale" | "fade";

/** Decorates a block when it enters from below the fold. Content is always visible. */
export function Reveal({
	children,
	className,
	delayMs = 0,
	variant = "rise",
	animateInitial = false,
}: {
	children: ReactNode;
	className?: string;
	delayMs?: number;
	variant?: RevealVariant;
	animateInitial?: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const finished = useRef(false);
	const [entering, setEntering] = useState(false);

	useEffect(() => {
		const node = ref.current;
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		if (!node || finished.current || motion.matches || typeof IntersectionObserver === "undefined") {
			return;
		}

		let waitingBelowFold = false;
		const stop = () => {
			finished.current = true;
			observer.disconnect();
			setEntering(false);
		};
		const observer = new IntersectionObserver(([entry]) => {
			if (finished.current) return;
			if (entry.isIntersecting) {
				finished.current = true;
				observer.disconnect();
				if (waitingBelowFold || animateInitial) setEntering(true);
			} else if (entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)) {
				waitingBelowFold = true;
			} else {
				stop();
			}
		});
		const onMotionChange = () => {
			if (motion.matches) stop();
		};

		observer.observe(node);
		node.addEventListener("focusin", stop);
		motion.addEventListener("change", onMotionChange);
		return () => {
			observer.disconnect();
			node.removeEventListener("focusin", stop);
			motion.removeEventListener("change", onMotionChange);
		};
	}, [animateInitial]);

	return (
		<div
			ref={ref}
			data-state={entering ? "entering" : "visible"}
			data-variant={variant}
			style={{ "--reveal-delay": `${delayMs}ms` } as CSSProperties}
			className={["reveal-block", className].filter(Boolean).join(" ")}
		>
			{children}
		</div>
	);
}
