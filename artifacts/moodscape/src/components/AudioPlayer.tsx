import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MoodConfig, MoodId } from "@/data/moods";

interface Props {
  mood: MoodConfig;
}

interface ApiTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  previewUrl?: string;
  artworkUrl100?: string;
}

interface ItunesSearchResponse {
  results: ApiTrack[];
}

interface Track {
  id: string;
  title: string;
  artist: string;
  previewUrl: string;
  artworkUrl: string;
}

type LikedTracksByMood = Record<MoodId, Track[]>;

const MOOD_SEARCH_TERMS: Record<MoodId, string> = {
  calm: "ambient calm spa",
  focus: "lofi beats instrumental",
  dreamy: "dream pop ambient",
  chaos: "drum and bass electronic",
};

const MAX_RESULTS = 12;
const LIKED_TRACKS_STORAGE_KEY = "moodscape-liked-tracks";

function createEmptyLikedTracksByMood(): LikedTracksByMood {
  return {
    calm: [],
    focus: [],
    dreamy: [],
    chaos: [],
  };
}

function isStoredTrack(value: unknown): value is Track {
  if (!value || typeof value !== "object") return false;

  const maybeTrack = value as Partial<Track>;
  return (
    typeof maybeTrack.id === "string" &&
    typeof maybeTrack.title === "string" &&
    typeof maybeTrack.artist === "string" &&
    typeof maybeTrack.previewUrl === "string" &&
    typeof maybeTrack.artworkUrl === "string"
  );
}

function isLikedTracksByMood(value: unknown): value is LikedTracksByMood {
  if (!value || typeof value !== "object") return false;

  const maybeTracks = value as Partial<Record<MoodId, unknown>>;

  return (
    Array.isArray(maybeTracks.calm) &&
    Array.isArray(maybeTracks.focus) &&
    Array.isArray(maybeTracks.dreamy) &&
    Array.isArray(maybeTracks.chaos) &&
    maybeTracks.calm.every(isStoredTrack) &&
    maybeTracks.focus.every(isStoredTrack) &&
    maybeTracks.dreamy.every(isStoredTrack) &&
    maybeTracks.chaos.every(isStoredTrack)
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function mapApiTrack(item: ApiTrack): Track | null {
  if (!item.previewUrl) return null;

  return {
    id: String(item.trackId),
    title: item.trackName,
    artist: item.artistName,
    previewUrl: item.previewUrl,
    artworkUrl: item.artworkUrl100 ?? "",
  };
}

/**
 * AudioPlayer — mood-based music player backed by the free iTunes Search API.
 * Uses real audio previews with playback controls and seek support.
 */
export function AudioPlayer({ mood }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tracksCountRef = useRef(0);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [likedTracksByMood, setLikedTracksByMood] = useState<LikedTracksByMood>(
    createEmptyLikedTracksByMood(),
  );

  const activeTrack = tracks[trackIndex] ?? null;
  const likedTracks = likedTracksByMood[mood.id];
  const likedTrackIds = useMemo(() => new Set(likedTracks.map((track) => track.id)), [likedTracks]);
  const isActiveTrackLiked = activeTrack ? likedTrackIds.has(activeTrack.id) : false;

  const totalTimeLabel = useMemo(() => formatTime(duration), [duration]);
  const currentTimeLabel = useMemo(() => formatTime(currentTime), [currentTime]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LIKED_TRACKS_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as unknown;

      if (Array.isArray(parsed)) {
        const legacyTracks = parsed.filter(isStoredTrack);
        setLikedTracksByMood({
          ...createEmptyLikedTracksByMood(),
          [mood.id]: legacyTracks,
        });
        return;
      }

      if (isLikedTracksByMood(parsed)) {
        setLikedTracksByMood(parsed);
      }
    } catch {
      setLikedTracksByMood(createEmptyLikedTracksByMood());
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(LIKED_TRACKS_STORAGE_KEY, JSON.stringify(likedTracksByMood));
  }, [likedTracksByMood]);

  useEffect(() => {
    tracksCountRef.current = tracks.length;
  }, [tracks.length]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const onTimeUpdate = () => {
      const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
      const nextTime = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;

      setDuration(nextDuration);
      setCurrentTime(nextTime);

      if (nextDuration > 0) {
        setProgress((nextTime / nextDuration) * 100);
      } else {
        setProgress(0);
      }
    };

    const onEnded = () => {
      setTrackIndex((index) => {
        const length = tracksCountRef.current;
        if (length === 0) return 0;
        return (index + 1) % length;
      });
    };

    const onLoadedMetadata = () => {
      const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(nextDuration);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTracks() {
      setIsLoading(true);
      setError(null);
      setTracks([]);
      setTrackIndex(0);
      setProgress(0);
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);

      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }

      try {
        const term = encodeURIComponent(MOOD_SEARCH_TERMS[mood.id]);
        const url = `https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=${MAX_RESULTS}`;
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`Music API request failed with status ${response.status}`);
        }

        const data: ItunesSearchResponse = await response.json();
        const mapped = data.results.map(mapApiTrack).filter((track): track is Track => track !== null);

        if (mapped.length === 0) {
          throw new Error("No preview tracks were returned for this mood.");
        }

        setTracks(mapped);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError("Unable to load tracks right now.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadTracks();

    return () => controller.abort();
  }, [mood.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;

    audio.src = activeTrack.previewUrl;
    audio.load();
    setProgress(0);
    setCurrentTime(0);
    setDuration(0);
  }, [activeTrack?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;

    if (isPlaying) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, activeTrack?.id]);

  function prev() {
    if (tracks.length === 0) return;
    setTrackIndex((i) => (i - 1 + tracks.length) % tracks.length);
    setProgress(0);
  }

  function next() {
    if (tracks.length === 0) return;
    setTrackIndex((i) => (i + 1) % tracks.length);
    setProgress(0);
  }

  function handleSeek(event: MouseEvent<HTMLDivElement>) {
    const audio = audioRef.current;
    if (!audio || duration <= 0) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const boundedRatio = Math.min(1, Math.max(0, ratio));
    const nextTime = boundedRatio * duration;

    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
    setProgress(boundedRatio * 100);
  }

  function toggleLike() {
    if (!activeTrack) return;

    setLikedTracksByMood((prev) => {
      const moodTracks = prev[mood.id];
      const alreadyLiked = moodTracks.some((track) => track.id === activeTrack.id);

      return {
        ...prev,
        [mood.id]: alreadyLiked
          ? moodTracks.filter((track) => track.id !== activeTrack.id)
          : [...moodTracks, activeTrack],
      };
    });
  }

  function playLikedTrack(track: Track) {
    const existingIndex = tracks.findIndex((current) => current.id === track.id);

    if (existingIndex >= 0) {
      setTrackIndex(existingIndex);
    } else {
      setTracks((prev) => [track, ...prev]);
      setTrackIndex(0);
    }

    setIsPlaying(true);
  }

  return (
    <div className="glass rounded-2xl p-5 w-full max-w-sm select-none">
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${mood.accent}44, ${mood.accent}11)`,
            border: `1px solid ${mood.accent}33`,
          }}
        >
          {activeTrack?.artworkUrl ? (
            <img
              src={activeTrack.artworkUrl}
              alt={activeTrack.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-end gap-[2px] h-6">
              {[0.4, 0.8, 0.55, 1, 0.65, 0.9, 0.45].map((height, i) => (
                <motion.div
                  key={i}
                  animate={isPlaying ? { scaleY: [height, 0.95, height] } : { scaleY: height * 0.4 }}
                  transition={{
                    duration: 0.4 + i * 0.08,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut",
                    delay: i * 0.05,
                  }}
                  style={{
                    width: 3,
                    height: "100%",
                    background: mood.barColor,
                    borderRadius: 2,
                    transformOrigin: "bottom",
                    opacity: isPlaying ? 0.9 : 0.4,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${mood.id}-${activeTrack?.id ?? "empty"}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 min-w-0"
          >
            <p className="text-sm font-medium text-white truncate">
              {isLoading ? "Finding tracks..." : activeTrack?.title ?? "No track available"}
            </p>
            <p className="text-xs mt-0.5 truncate" style={{ color: mood.accent, opacity: 0.7 }}>
              {error ? error : activeTrack?.artist ?? "iTunes Preview"}
            </p>
          </motion.div>
        </AnimatePresence>

        <button
          onClick={toggleLike}
          disabled={!activeTrack || isLoading}
          className="transition-opacity text-sm"
          style={{
            opacity: isActiveTrackLiked ? 1 : 0.4,
            color: isActiveTrackLiked ? mood.accent : "#ffffff",
          }}
          aria-label={isActiveTrackLiked ? "Unlike track" : "Like track"}
          title={isActiveTrackLiked ? "Unlike track" : "Like track"}
        >
          ♥
        </button>
      </div>

      <div className="mb-3">
        <div
          className="relative h-1 rounded-full bg-white/10 overflow-hidden cursor-pointer"
          onClick={handleSeek}
        >
          <motion.div
            className="absolute left-0 top-0 h-full rounded-full"
            style={{ background: mood.accent }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.15 }}
          />
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full -translate-x-1/2"
            style={{
              background: mood.accent,
              boxShadow: `0 0 8px ${mood.accent}`,
              left: `${progress}%`,
              opacity: isPlaying ? 1 : 0.5,
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-white/30">
          <span>{currentTimeLabel}</span>
          <span>{totalTimeLabel}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6">
        <button
          onClick={prev}
          disabled={tracks.length === 0 || isLoading}
          className="text-white/40 hover:text-white transition-colors text-sm"
        >
          ⏮
        </button>
        <motion.button
          onClick={() => setIsPlaying((p) => !p)}
          disabled={tracks.length === 0 || isLoading}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-base transition-all"
          style={{
            background: `linear-gradient(135deg, ${mood.accent}, ${mood.accent}88)`,
            boxShadow: isPlaying ? `0 0 20px ${mood.accent}80` : "none",
          }}
        >
          {isPlaying ? "⏸" : "▶"}
        </motion.button>
        <button
          onClick={next}
          disabled={tracks.length === 0 || isLoading}
          className="text-white/40 hover:text-white transition-colors text-sm"
        >
          ⏭
        </button>
      </div>

      <div className="mt-5 pt-4 border-t border-white/10">
        <p className="text-[10px] uppercase tracking-[0.28em] mb-3" style={{ color: mood.accent, opacity: 0.75 }}>
          Liked Songs
        </p>

        {likedTracks.length === 0 ? (
          <p className="text-xs text-white/40">No liked songs yet.</p>
        ) : (
          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {likedTracks.map((track) => {
              const isCurrent = activeTrack?.id === track.id;

              return (
                <button
                  key={track.id}
                  onClick={() => playLikedTrack(track)}
                  className="w-full text-left rounded-lg px-2.5 py-2 transition-colors bg-white/[0.04] hover:bg-white/[0.08]"
                >
                  <p className="text-xs text-white truncate">
                    {isCurrent ? (isPlaying ? "Playing: " : "Ready: ") : "Play: "}
                    {track.title}
                  </p>
                  <p className="text-[11px] truncate" style={{ color: mood.accent, opacity: 0.72 }}>
                    {track.artist}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
