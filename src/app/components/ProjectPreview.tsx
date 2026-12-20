import { useCallback, useEffect, useRef, useState } from "react";
import { t, type Language } from "../i18n";
import { Link } from "../router";

type PreviewState = "idle" | "playing" | "paused" | "failed";

function pauseOtherPreviews(current: HTMLVideoElement): void {
	for (const other of document.querySelectorAll<HTMLVideoElement>("video[data-project-demo]")) {
		if (other !== current && !other.paused) {
			other.pause();
		}
	}
}

export function ProjectPreview({
	src,
	poster,
	title,
	language,
	eager,
	caseHref,
}: {
	src: string;
	poster: string;
	title: string;
	language: Language;
	eager?: boolean;
	caseHref?: string;
}) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const progressRef = useRef<HTMLDivElement>(null);
	const attemptRef = useRef(0);
	const inViewRef = useRef(true);
	const [state, setState] = useState<PreviewState>("idle");

	const updateProgress = useCallback((video: HTMLVideoElement | null) => {
		const bar = progressRef.current;
		if (!bar) return;
		const duration = video?.duration ?? 0;
		const ratio =
			video && Number.isFinite(duration) && duration > 0
				? Math.min(1, Math.max(0, video.currentTime / duration))
				: 0;
		bar.style.transform = `scaleX(${ratio})`;
		bar.style.opacity = ratio > 0 ? "1" : "0";
	}, []);

	const invalidateAndPause = useCallback((video: HTMLVideoElement | null) => {
		attemptRef.current += 1;
		if (video && !video.paused) {
			video.pause();
		}
	}, []);

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset the video element whenever the source changes
	useEffect(() => {
		const video = videoRef.current;
		attemptRef.current += 1;
		if (!video) return;
		video.pause();
		video.removeAttribute("src");
		video.load();
		video.loop = false;
		setState("idle");
		updateProgress(null);
	}, [src, updateProgress]);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		const motion =
			typeof window.matchMedia === "function"
				? window.matchMedia("(prefers-reduced-motion: reduce)")
				: null;

		const pauseNow = () => {
			invalidateAndPause(video);
		};

		const onVisibilityChange = () => {
			if (document.hidden) pauseNow();
		};

		const onMotionChange = (event: MediaQueryListEvent) => {
			video.loop = false;
			if (event.matches) pauseNow();
		};

		const observer =
			typeof IntersectionObserver === "undefined"
				? undefined
				: new IntersectionObserver(([entry]) => {
						inViewRef.current = entry.isIntersecting;
						if (!entry.isIntersecting) pauseNow();
					});

		observer?.observe(video);
		document.addEventListener("visibilitychange", onVisibilityChange);
		motion?.addEventListener("change", onMotionChange);

		return () => {
			observer?.disconnect();
			document.removeEventListener("visibilitychange", onVisibilityChange);
			motion?.removeEventListener("change", onMotionChange);
			pauseNow();
		};
	}, [invalidateAndPause]);

	const togglePlayback = async () => {
		const video = videoRef.current;
		if (!video) return;

		if (!video.paused) {
			invalidateAndPause(video);
			setState(video.currentTime > 0 ? "paused" : "idle");
			return;
		}

		pauseOtherPreviews(video);
		const attemptId = ++attemptRef.current;
		const reduceMotion =
			typeof window.matchMedia === "function" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		video.loop = !reduceMotion;

		const needsReload = state === "failed" || !video.hasAttribute("src") || Boolean(video.error);
		if (needsReload) {
			video.src = src;
			video.load();
			updateProgress(null);
		} else if (video.ended) {
			video.currentTime = 0;
		}

		try {
			await video.play();
			if (attemptRef.current !== attemptId || document.hidden || !inViewRef.current) {
				video.pause();
				return;
			}
			pauseOtherPreviews(video);
			setState("playing");
		} catch (error) {
			if (attemptRef.current !== attemptId) return;
			if (error instanceof DOMException && error.name === "AbortError") return;
			setState("failed");
		}
	};

	const labelKey =
		state === "playing"
			? "projects.pausePreview"
			: state === "paused"
				? "projects.resumePreview"
				: state === "failed"
					? "projects.previewRetry"
					: "projects.playPreview";
	const label = t(language, labelKey);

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
					ref={videoRef}
					data-project-demo
					data-preview-state={state}
					muted
					playsInline
					poster={poster}
					preload="none"
					tabIndex={-1}
					aria-hidden="true"
					onPlaying={(event) => {
						const video = event.currentTarget;
						if (document.hidden || !inViewRef.current) {
							invalidateAndPause(video);
							return;
						}
						pauseOtherPreviews(video);
						setState("playing");
						updateProgress(video);
					}}
					onTimeUpdate={(event) => updateProgress(event.currentTarget)}
					onPause={(event) => {
						const video = event.currentTarget;
						updateProgress(video);
						setState((current) => {
							if (current === "failed") return current;
							if (video.ended) return "idle";
							return video.currentTime > 0 ? "paused" : "idle";
						});
					}}
					onEnded={(event) => {
						updateProgress(event.currentTarget);
						setState("idle");
					}}
					onError={() => {
						attemptRef.current += 1;
						updateProgress(null);
						setState("failed");
					}}
					className={`pointer-events-none absolute inset-0 z-10 size-full bg-[#111317] object-contain ${state === "failed" ? "opacity-0" : "opacity-100"}`}
				/>
				<div
					ref={progressRef}
					aria-hidden="true"
					style={{ transform: "scaleX(0)", opacity: 0 }}
					className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] origin-left bg-accent"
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
			{state === "failed" && (
				<p role="status" className="text-sm text-muted">
					{t(language, "projects.previewUnavailable")}
				</p>
			)}
		</div>
	);
}
