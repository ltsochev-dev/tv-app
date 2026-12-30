import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  FocusContext,
  setFocus,
  useFocusable,
} from "@noriginmedia/norigin-spatial-navigation";
// import { streamUrl } from "../api/streams";
import { useAction } from "../input/useAction";
import { formatTime } from "../player/formatTime";
import { createShakaPlayer } from "../player/shakaPlayer";
import type { Player } from "../player/types";
import { Button } from "../ui/Button";
import { Message } from "../ui/Message";
import { PlayerControls, SEEK_BAR_KEY } from "../ui/PlayerControls";
import {
  playbackQuery,
  serverList,
  subtitleQuery,
  type ServerName,
} from "../api/proxmox";
import { useQuery } from "@tanstack/react-query";
import { SubtitlePicker } from "../ui/SubtitlePicker";
import { ServerPicker } from "../ui/ServerPicker";

const SEEK_SECONDS = 10;
const CONTROLS_TIMEOUT_MS = 3000;
const FAILED_BACK_KEY = "player:failed-back";

export function PlayerScreen() {
  // Only episode routes have a season and episode.
  const { id = "", season, episode } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(true);
  // Changes on every interaction, which restarts the hide timer below.
  const [activity, setActivity] = useState(0);
  const [recentlyActive, setRecentlyActive] = useState(true);
  const [server, setServer] = useState<ServerName>("beta");
  const { data: playbackData } = useQuery(
    playbackQuery({ id, season, episode }, server),
  );
  const { data: subtitleList } = useQuery(
    subtitleQuery({ id, season, episode }),
  );
  const [menu, setMenu] = useState<"servers" | "subtitles" | null>(null);
  const [subtitleId, setSubtitleId] = useState<string | null>();
  const serverNames = useMemo(
    () =>
      new Map(
        Object.entries(serverList).map(([key, value]) => [key, value.name]),
      ),
    [],
  );

  const subtitles = useMemo(
    () => new Map((subtitleList ?? []).map((s) => [s.file, s.label])),
    [subtitleList],
  );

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

  const seekTo = (fraction: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    seek(fraction * video.duration - video.currentTime);
  };
  const goBack = () => void navigate(-1);

  const { ref, focusKey } = useFocusable<object, HTMLElement>({
    focusKey: "player",
  });
  const controlsVisible = paused || recentlyActive;

  useAction((action) => {
    switch (action) {
      case "back":
      case "stop":
        goBack();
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

  useEffect(() => {
    void setFocus(failed ? FAILED_BACK_KEY : SEEK_BAR_KEY);
  }, [failed]);

  // Leave the buttons when they hide, so OK never presses one that isn't visible.
  useEffect(() => {
    if (!failed && !controlsVisible) void setFocus(SEEK_BAR_KEY);
  }, [failed, controlsVisible]);

  useEffect(() => {
    const timer = setTimeout(
      () => setRecentlyActive(false),
      CONTROLS_TIMEOUT_MS,
    );
    return () => clearTimeout(timer);
  }, [activity]);

  const playbackUrl = playbackData?.url;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playbackUrl) return;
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

      created
        .getNetworkingEngine()
        ?.registerResponseFilter((type, response) => {
          if (type !== created.requestType.SEGMENT) {
            return;
          }

          response.headers["content-type"] = "video/mp4";
        });

      await created.load(playbackUrl);
      if (!cancelled) await created.play().catch(() => setPaused(true));
    };
    start().catch(fail);

    return () => {
      cancelled = true;
      playerRef.current = null;
      void player?.destroy();
    };
  }, [id, season, episode, playbackUrl]);

  const handleSubtitleChange = useCallback(
    (key: string | null) => {
      setSubtitleId(key);
      const sub = subtitleList?.find((sub) => sub.file === key);
      if (sub) {
        playerRef.current?.setSubtitle({ url: sub.file, lang: sub.label });
      }

      if (!key) {
        playerRef.current?.setSubtitle(undefined);
      }
    },
    [subtitleList],
  );

  if (failed) {
    return (
      <Message title="Could not play this video">
        <Button label="Back" focusKey={FAILED_BACK_KEY} onSelect={goBack} />
      </Message>
    );
  }

  return (
    <FocusContext value={focusKey}>
      <main ref={ref} className="screen player" onMouseMove={showControls}>
        <video
          ref={videoRef}
          className="player__video"
          onClick={toggle}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onTimeUpdate={(event) => {
            // Written directly to the DOM to avoid re-rendering several times a second.
            const { currentTime, duration } = event.currentTarget;
            if (progressRef.current && duration > 0) {
              progressRef.current.style.transform = `scaleX(${currentTime / duration})`;
            }
            if (timeRef.current) {
              timeRef.current.textContent = `${formatTime(currentTime)} / ${formatTime(duration)}`;
            }
          }}
        />
        <PlayerControls
          visible={controlsVisible}
          paused={paused}
          seekSeconds={SEEK_SECONDS}
          progressRef={progressRef}
          timeRef={timeRef}
          onBack={goBack}
          onToggle={toggle}
          onSeekBy={seek}
          onSeekTo={seekTo}
          onActivity={showControls}
        >
          <SubtitlePicker
            subtitles={subtitles}
            value={subtitleId}
            onChange={handleSubtitleChange}
            open={menu === "subtitles"}
            onOpenChange={(open) => setMenu(open ? "subtitles" : null)}
            onFocus={showControls}
          />
          <ServerPicker
            servers={serverNames}
            value={server}
            onChange={(val) => setServer(val as ServerName)}
            open={menu === "servers"}
            onOpenChange={(open) => setMenu(open ? "servers" : null)}
            onFocus={showControls}
          />
        </PlayerControls>
      </main>
    </FocusContext>
  );
}
