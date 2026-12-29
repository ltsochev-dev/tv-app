import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useFocusable } from "@noriginmedia/norigin-spatial-navigation";
import { streamUrl } from "../api/streams";
import { useAction } from "../input/useAction";
import { createShakaPlayer } from "../player/shakaPlayer";
import type { Player } from "../player/types";
import { Message } from "../ui/Message";

const BASE_URL = "https://vidnest.fun/";
const SEEK_SECONDS = 10;
const CONTROLS_TIMEOUT_MS = 3000;

export function PlayerScreen() {
  // Only episode routes have a season and episode.
  const { id = "", season, episode } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(true);
  // Changes on every interaction, which restarts the hide timer below.
  const [activity, setActivity] = useState(0);
  const [recentlyActive, setRecentlyActive] = useState(true);

  const showControls = () => {
    setRecentlyActive(true);
    setActivity((n) => n + 1);
  };

  const play = () => {
    // Browsers may block autoplay with sound; the controls then show it as paused.
    playerRef.current?.play().catch(() => setPaused(true));
    showControls();
  };
  const pause = () => {
    playerRef.current?.pause();
    showControls();
  };
  const toggle = () => (playerRef.current?.isPaused() ? play() : pause());
  const seek = (seconds: number) => {
    playerRef.current?.seekBy(seconds);
    showControls();
  };

  const { ref, focusSelf } = useFocusable<object, HTMLElement>({
    focusKey: "player",
    onEnterPress: (_props, details) => {
      if ((details.pressedKeys.enter ?? 0) <= 1) toggle();
    },
    onArrowPress: (direction) => {
      if (direction === "left") seek(-SEEK_SECONDS);
      else if (direction === "right") seek(SEEK_SECONDS);
      else showControls();
      return false;
    },
  });

  useAction((action) => {
    switch (action) {
      case "back":
      case "stop":
        void navigate(-1);
        break;
      case "playPause":
        toggle();
        break;
      case "play":
        play();
        break;
      case "pause":
        pause();
        break;
      case "rewind":
        seek(-SEEK_SECONDS);
        break;
      case "fastForward":
        seek(SEEK_SECONDS);
        break;
    }
  });

  useEffect(() => focusSelf(), [focusSelf]);

  useEffect(() => {
    const timer = setTimeout(
      () => setRecentlyActive(false),
      CONTROLS_TIMEOUT_MS,
    );
    return () => clearTimeout(timer);
  }, [activity]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    let player: Player | null = null;

    const fail = (error: unknown) => {
      if (cancelled) return;
      console.error("Playback failed", error);
      setFailed(true);
    };

    const start = async () => {
      const created = await createShakaPlayer(video, fail);
      if (cancelled) {
        await created.destroy();
        return;
      }
      player = created;
      playerRef.current = created;
      await created.load(
        streamUrl(
          season && episode
            ? { type: "tv", id, season, episode }
            : { type: "movie", id },
        ),
      );
      if (!cancelled) await created.play().catch(() => setPaused(true));
    };
    start().catch(fail);

    return () => {
      cancelled = true;
      playerRef.current = null;
      void player?.destroy();
    };
  }, [id, season, episode]);

  if (failed) {
    return (
      <Message title="Could not play this video">Press Back to return.</Message>
    );
  }

  const isTvShow = season && episode;
  const embedUrl = new URL(
    isTvShow ? `/tv/${id}/${season}/${episode}` : `/movie/${id}`,
    BASE_URL,
  );

  return (
    <main
      ref={ref}
      className="screen player"
      onClick={toggle}
      onMouseMove={showControls}
    >
      <iframe
        src={embedUrl.toString()}
        frameBorder="0"
        scrolling="no"
        title="Video player"
        allow="encrypted-media; autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        className="player__embed"
      >
        Your device doesn't support embedding
      </iframe>
    </main>
  );

  // return (
  //   <main ref={ref} className="screen player" onClick={toggle} onMouseMove={showControls}>
  //     <video
  //       ref={videoRef}
  //       className="player__video"
  //       onPlay={() => setPaused(false)}
  //       onPause={() => setPaused(true)}
  //       onTimeUpdate={(event) => {
  //         // Written directly to the DOM to avoid re-rendering several times a second.
  //         const { currentTime, duration } = event.currentTarget;
  //         if (progressRef.current && duration > 0) {
  //           progressRef.current.style.transform = `scaleX(${currentTime / duration})`;
  //         }
  //       }}
  //     />
  //     <div className={`player__controls${paused || recentlyActive ? ' is-visible' : ''}`}>
  //       {paused ? 'Paused' : 'Playing'}
  //       <div className="player__track">
  //         <div ref={progressRef} className="player__progress" />
  //       </div>
  //     </div>
  //   </main>
  // );
}
