import { useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValueEvent, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

/* Showreel with chapters. One clock (t, in seconds) drives everything:
   the real video when there is one, otherwise a simulated reel so the
   timeline still works before the video is uploaded.                    */
const EASE = [0.2, 0.8, 0.2, 1];
const FPS = 25;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function useReel(cfg) {
  const reduce = useReducedMotion();
  const { chapters, video } = cfg;
  const videoRef = useRef(null);
  const scrubbing = useRef(false);
  const t = useMotionValue(0);
  const [duration, setDuration] = useState(cfg.duration || 90);
  const dur = useRef(duration); dur.current = duration;
  const [playing, setPlaying] = useState(!reduce);
  const [chapter, setChapter] = useState(0);

  useMotionValueEvent(t, "change", v => {
    let c = 0;
    chapters.forEach((ch, i) => { if (v >= ch.t) c = i; });
    setChapter(prev => (prev === c ? prev : c));
  });

  useAnimationFrame((_, dt) => {
    const v = videoRef.current;
    if (v) { t.set(v.currentTime); return; }
    if (playing && !scrubbing.current) t.set((t.get() + dt / 1000) % dur.current);
  });

  const seek = s => {
    s = clamp(s, 0, dur.current - 0.01);
    t.set(s);
    if (videoRef.current) videoRef.current.currentTime = s;
  };
  const toggle = () => {
    const v = videoRef.current;
    if (v) { if (v.paused) v.play(); else v.pause(); }
    else setPlaying(p => !p);
  };
  return { chapters, video, videoRef, t, duration, setDuration, dur, chapter, playing, setPlaying, toggle, seek, scrubbing };
}

/* What sits inside the big media box. */
export function ReelScreen({ reel }) {
  const { chapters, chapter, video, videoRef, t, playing, toggle, setDuration, setPlaying } = reel;
  const [muted, setMuted] = useState(true);
  const frame = useTransform(t, v => `FRAME ${String(Math.floor(v * FPS)).padStart(4, "0")} · ${FPS} fps`);
  const time = useTransform(t, v => fmt(v));
  return (
    <div className="reel-screen" onClick={toggle}>
      {video ? (
        <video ref={videoRef} src={video} muted={muted} autoPlay loop playsInline preload="metadata"
          onLoadedMetadata={e => setDuration(e.currentTarget.duration || 90)}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      ) : (
        <div className="reel-sim">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={chapter} className="reel-chapter"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: EASE }}>
              <span>chapter {String(chapter + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
              <b>{chapters[chapter].label}</b>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
      <motion.span className="reel-frame">{frame}</motion.span>
      <div className="reel-ctrl" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
        <motion.span className="reel-time">{time}</motion.span>
        {video && <button type="button" onClick={() => setMuted(m => !m)}>{muted ? "sound off" : "sound on"}</button>}
      </div>
    </div>
  );
}

/* Keyframe timeline under the reel: diamonds = chapters, draggable playhead. */
export function ReelTimeline({ reel }) {
  const { chapters, chapter, t, dur, seek, scrubbing } = reel;
  const track = useRef(null);
  const left = useTransform(t, v => `${(v / dur.current) * 100}%`);
  const fill = useTransform(t, v => v / dur.current);
  const at = e => {
    const r = track.current.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * dur.current);
  };
  return (
    <motion.div className="reel-tl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}>
      <div ref={track} className="reel-track" role="slider" tabIndex={0} aria-label="Showreel timeline"
        aria-valuemin={0} aria-valuemax={Math.round(dur.current)} aria-valuenow={Math.round(t.get())}
        onPointerDown={e => {
          if (e.target.closest(".reel-kf")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          scrubbing.current = true; at(e);
        }}
        onPointerMove={e => { if (scrubbing.current) at(e); }}
        onPointerUp={() => { scrubbing.current = false; }}
        onPointerCancel={() => { scrubbing.current = false; }}
        onKeyDown={e => {
          const k = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
          if (k) { e.preventDefault(); seek(t.get() + k); }
        }}>
        <div className="reel-rail" />
        <motion.div className="reel-fill" style={{ scaleX: fill }} />
        {chapters.map((c, i) => (
          <motion.button key={c.label} type="button" className={`reel-kf${i === chapter ? " on" : ""}`}
            style={{ left: `${(c.t / dur.current) * 100}%` }} aria-label={`Jump to ${c.label}`}
            whileHover={{ scale: 1.35 }} whileTap={{ scale: 0.9 }} onClick={() => seek(c.t)} />
        ))}
        <motion.div className="reel-head" style={{ left }} />
      </div>
      <div className="reel-chips">
        {chapters.map((c, i) => (
          <motion.button key={c.label} type="button" className={i === chapter ? "on" : ""}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => seek(c.t)}>
            <i>{String(i + 1).padStart(2, "0")}</i>{c.label}<span>{fmt(c.t)}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
