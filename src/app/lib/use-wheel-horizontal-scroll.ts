import { useEffect, useRef } from "react";
import { nextHorizontalScrollLeft, normalizeWheelDelta } from "./wheel-scroll";

/**
 * Converts vertical mouse-wheel deltas into smooth inertial horizontal gliding
 * on desktop viewports while yielding cleanly to touch, trackpad X, and button scrolls.
 */
export function useWheelHorizontalScroll<T extends HTMLElement>() {
	const ref = useRef<T>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;

		let targetLeft = element.scrollLeft;
		let raf = 0;
		let lastTime = 0;

		const stopGlide = () => {
			if (raf) {
				cancelAnimationFrame(raf);
				raf = 0;
			}
			lastTime = 0;
		};

		const stepGlide = (now: number) => {
			const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
			lastTime = now;
			const diff = targetLeft - element.scrollLeft;
			if (Math.abs(diff) <= 0.6) {
				element.scrollLeft = targetLeft;
				stopGlide();
				return;
			}
			const factor = 1 - Math.exp(-dt * 12);
			element.scrollLeft += diff * factor;
			raf = requestAnimationFrame(stepGlide);
		};

		const onWheel = (event: WheelEvent) => {
			if (event.ctrlKey || event.defaultPrevented) return;
			if (!window.matchMedia("(min-width: 640px)").matches) return;
			if (event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
				stopGlide();
				return;
			}

			const max = element.scrollWidth - element.clientWidth;
			if (max <= 0) return;

			const delta = normalizeWheelDelta(
				event.deltaY,
				event.deltaMode,
				element.clientWidth,
			);
			const base = raf ? targetLeft : element.scrollLeft;
			const next = nextHorizontalScrollLeft(base, delta, max);

			if (next === base) return;

			event.preventDefault();
			const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			if (reduceMotion) {
				stopGlide();
				element.scrollLeft = next;
				targetLeft = next;
				return;
			}

			targetLeft = next;
			if (!raf) {
				lastTime = 0;
				raf = requestAnimationFrame(stepGlide);
			}
		};

		const onManualInteract = () => {
			stopGlide();
			targetLeft = element.scrollLeft;
		};

		element.addEventListener("wheel", onWheel, { passive: false });
		element.addEventListener("pointerdown", onManualInteract, { passive: true });
		element.addEventListener("touchstart", onManualInteract, { passive: true });

		return () => {
			stopGlide();
			element.removeEventListener("wheel", onWheel);
			element.removeEventListener("pointerdown", onManualInteract);
			element.removeEventListener("touchstart", onManualInteract);
		};
	}, []);

	return ref;
}
