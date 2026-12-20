import { useEffect, useRef, useState } from "react";
import { t, type Language } from "../i18n";
import { Link } from "../router";

export function ProjectPreview({ src, poster, title, language, eager, caseHref }: {
	src: string;
	poster: string;
	title: string;
	language: Language;
	eager?: boolean;
	caseHref?: string;
}) {
	const ref = useRef<HTMLVideoElement>(null);
	const [playing, setPlaying] = useState(false);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		const video = ref.current;
		if (!video) return;
		const pause = () => video.pause();
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const onVisibilityChange = () => {
			if (document.hidden) pause();
		};
		const observer = typeof IntersectionObserver === "undefined" ? undefined :
			new IntersectionObserver(([entry]) => {
				if (!entry.isIntersecting) pause();
			});
		observer?.observe(video);
		document.addEventListener("visibilitychange", onVisibilityChange);
		motion.addEventListener("change", pause);
		return () => {
			observer?.disconnect();
			document.removeEventListener("visibilitychange", onVisibilityChange);
			motion.removeEventListener("change", pause);
			pause();
		};
	}, []);

	const togglePlayback = async () => {
		const video = ref.current;
		if (!video) return;
		if (!video.paused) {
			video.pause();
			return;
		}
		for (const other of document.querySelectorAll<HTMLVideoElement>("video[data-project-demo]")) {
			if (other !== video) other.pause();
		}
		setFailed(false);
		if (!video.hasAttribute("src") || video.error) video.src = src;
		try {
			await video.play();
		} catch (error) {
			if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
		}
	};

	const label = t(language, playing ? "projects.pausePreview" : "projects.playPreview");
	return (
		<div>
			<div data-project-frame className="relative aspect-[16/10] border border-border bg-[#111317]">
				{caseHref ? (
					<Link href={caseHref} aria-label={`${t(language, "projects.viewCase")}: ${title}`} className="absolute inset-0 z-0">
						<img src={poster} alt="" loading={eager ? "eager" : "lazy"} decoding="async" className="size-full object-contain" />
					</Link>
				) : (
					<img src={poster} alt="" loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 z-0 size-full object-contain" />
				)}
				<video
					ref={ref}
					data-project-demo
					muted
					playsInline
					poster={poster}
					preload="none"
					tabIndex={-1}
					aria-hidden="true"
					onPlaying={() => setPlaying(true)}
					onPause={() => setPlaying(false)}
					onEnded={() => setPlaying(false)}
					onError={() => setFailed(true)}
					className={`pointer-events-none absolute inset-0 z-10 size-full bg-[#111317] object-contain ${failed ? "opacity-0" : "opacity-100"}`}
				/>
			</div>
			<button
				type="button"
				aria-label={`${label}: ${title}`}
				className="min-h-11 text-left text-sm text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-current"
				onClick={togglePlayback}
			>
				{label}
			</button>
			{failed && <p role="status" className="text-sm text-muted">{t(language, "projects.previewUnavailable")}</p>}
		</div>
	);
}
