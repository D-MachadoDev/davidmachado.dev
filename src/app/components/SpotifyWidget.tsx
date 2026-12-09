import { useEffect, useState } from "react";
import { t, type Language } from "../i18n";
import { playStardewSelect } from "../lib/sound";

interface SpotifyTrackData {
	status: "playing" | "last_played" | "unavailable";
	isPlaying: boolean;
	title?: string;
	artist?: string;
	album?: string;
	spotifyUrl?: string | null;
}

const POLL_INTERVAL_MS = 60_000;

function SpotifyMark({ isPlaying }: { isPlaying: boolean }) {
	return (
		<span className="relative inline-flex shrink-0 items-center justify-center">
			<svg viewBox="0 0 24 24" className="h-7 w-7 text-[#1DB954]" fill="currentColor" aria-hidden="true">
				<path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12S6.2 22.5 12 22.5 22.5 17.8 22.5 12 17.8 1.5 12 1.5zm4.82 15.14a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.15a.75.75 0 1 1-.33-1.46c4.57-1.05 8.5-.6 11.66 1.33.36.22.47.68.25 1.03zm1.47-3.27a.94.94 0 0 1-1.29.31c-3.23-1.99-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.36-1.32 9.79-.68 13.5 1.6.44.27.58.85.31 1.29zm.13-3.4c-3.87-2.3-10.26-2.51-13.95-1.39a1.12 1.12 0 1 1-.65-2.15c4.24-1.29 11.3-1.04 15.76 1.61a1.12 1.12 0 0 1-1.16 1.93z" />
			</svg>
			{isPlaying && (
				<span
					aria-hidden="true"
					className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-background motion-safe:animate-pulse"
				/>
			)}
		</span>
	);
}

/**
 * Displays live Spotify playback or the most recently played track fetched from `/api/spotify`.
 * Renders nothing when unconfigured or offline so static environments never show a broken card.
 */
export function SpotifyWidget({
	language,
	className = "",
}: {
	language: Language;
	className?: string;
}) {
	const [track, setTrack] = useState<SpotifyTrackData | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let cancelled = false;

		const loadTrack = async () => {
			try {
				const res = await fetch("/api/spotify");
				if (!res.ok) return;
				const contentType = res.headers.get("content-type") ?? "";
				if (!contentType.includes("application/json")) return;
				const data = (await res.json()) as SpotifyTrackData;
				if (!cancelled && data && data.status !== "unavailable" && data.title) {
					setTrack(data);
				} else if (!cancelled && data?.status === "unavailable") {
					setTrack(null);
				}
			} catch {
				// Ignore network/offline errors; widget remains hidden cleanly.
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		};

		void loadTrack();
		const intervalId = window.setInterval(() => {
			if (!document.hidden) {
				void loadTrack();
			}
		}, POLL_INTERVAL_MS);

		return () => {
			cancelled = true;
			window.clearInterval(intervalId);
		};
	}, []);

	if (loading) {
		return <div aria-hidden="true" className={`min-h-[28px] ${className}`} />;
	}

	if (!track || track.status === "unavailable" || !track.title) {
		return null;
	}

	const label = t(language, track.isPlaying ? "spotify.nowPlaying" : "spotify.lastPlayed");
	const content = (
		<div className="flex min-w-0 items-center gap-3">
			<SpotifyMark isPlaying={track.isPlaying} />
			<div className="min-w-0 text-left">
				<p className="font-mono text-[10px] leading-tight text-muted">{label}</p>
				<p className="truncate font-sans text-[13px] font-medium leading-snug text-foreground">
					{track.title}
				</p>
				{track.artist && (
					<p className="truncate font-sans text-[11px] leading-tight text-muted">
						{track.artist}
					</p>
				)}
			</div>
		</div>
	);

	if (track.spotifyUrl) {
		return (
			<a
				href={track.spotifyUrl}
				target="_blank"
				rel="noopener noreferrer"
				onClick={() => playStardewSelect()}
				aria-label={`${label}: ${track.title}${track.artist ? ` — ${track.artist}` : ""}`}
				className={`group inline-flex min-h-[28px] max-w-full rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-foreground/10 hover:bg-foreground/[0.03] ${className}`}
			>
				{content}
			</a>
		);
	}

	return <div className={`inline-flex min-h-[28px] max-w-full py-1.5 ${className}`}>{content}</div>;
}
