import type { ReactNode, RefObject } from "react";
import { Button } from "./Button";
import { SeekBar } from "./SeekBar";

/** Focus rests here while the controls are hidden: left/right seek and OK toggles playback. */
export const SEEK_BAR_KEY = "player:seek";

interface PlayerControlsProps {
  visible: boolean;
  paused: boolean;
  seekSeconds: number;
  progressRef: RefObject<HTMLDivElement | null>;
  timeRef: RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onToggle: () => void;
  onSeekBy: (seconds: number) => void;
  onSeekTo: (fraction: number) => void;
  /** Focus moved between controls, so they should stay visible. */
  onActivity: () => void;
  /** Extra controls, such as a ServerPicker, shown on the right. */
  children?: ReactNode;
}

export function PlayerControls({
  visible,
  paused,
  seekSeconds,
  progressRef,
  timeRef,
  onBack,
  onToggle,
  onSeekBy,
  onSeekTo,
  onActivity,
  children,
}: PlayerControlsProps) {
  return (
    <div className={`player__controls${visible ? " is-visible" : ""}`}>
      <div className="player__top">
        <Button
          label="Back"
          focusKey="player:back"
          onFocus={onActivity}
          onSelect={onBack}
        />
      </div>
      <div className="player__bottom">
        <SeekBar
          focusKey={SEEK_BAR_KEY}
          progressRef={progressRef}
          onStep={(direction) => onSeekBy(direction * seekSeconds)}
          onSeekTo={onSeekTo}
          onToggle={onToggle}
        />
        <div className="player__buttons">
          <Button
            label={paused ? "Play" : "Pause"}
            focusKey="player:toggle"
            onFocus={onActivity}
            onSelect={onToggle}
          />
          <Button
            label={`-${seekSeconds}s`}
            focusKey="player:rewind"
            onFocus={onActivity}
            onSelect={() => onSeekBy(-seekSeconds)}
          />
          <Button
            label={`+${seekSeconds}s`}
            focusKey="player:forward"
            onFocus={onActivity}
            onSelect={() => onSeekBy(seekSeconds)}
          />
          <div ref={timeRef} className="player__time" />
          {children}
        </div>
      </div>
    </div>
  );
}
