import { useEffect, useRef } from "react";
import { type OceanCallbacks, OceanEngine } from "./engine";
import type { AsciiTheme } from "./renderer";
import type { SharkSpec } from "./world";

export type { OceanCallbacks };

/** Glyphs come from the canvas's font-family, so give it (or a parent) a monospace font. */
export function AsciiOcean({
	className,
	sharks,
	theme = "dark",
	callbacks,
}: {
	className?: string;
	sharks?: SharkSpec[];
	theme?: AsciiTheme;
	callbacks?: OceanCallbacks;
}) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const callbacksRef = useRef<OceanCallbacks | undefined>(callbacks);
	callbacksRef.current = callbacks;

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const engine = new OceanEngine(canvas, sharks, theme, {
			onFeed: (x, y) => callbacksRef.current?.onFeed?.(x, y),
			onPelletEat: (x, y) => callbacksRef.current?.onPelletEat?.(x, y),
		});
		return () => engine.destroy();
		// The roster and theme are fixed for the life of one canvas; a theme
		// change deliberately starts a fresh engine with the matching palette.
	}, [sharks, theme]);

	return <canvas ref={canvasRef} aria-hidden="true" className={`ascii-ocean ${className ?? ""}`} />;
}
