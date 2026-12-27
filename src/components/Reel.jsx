import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValueEvent, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

/* Showreel with chapters. One clock (t, in seconds) drives everything:
   the real video when there is one, otherwise a simulated reel so the
   timeline still works before the video is uploaded.                    */
const EASE = [0.2, 0.8, 0.2, 1];
const FPS = 25;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const VIMEO = "https://player.vimeo.com";

export function useReel(cfg) {
  const reduce = useReducedMotion();
  const { chapters, video } = cfg;
  const vimeo = !video && cfg.vimeo ? String(cfg.vimeo) : null; // a video file wins over Vimeo
  const videoRef = useRef(null);
  const iframeRef = useRef(null);
  const scrubbing = useRef(false);
  const t = useMotionValue(0);
  const [duration, setDuration] = useState(cfg.duration || 90);
  const dur = useRef(duration); dur.current = duration;
  const [playing, setPlaying] = useState(!reduce && !vimeo);
  // which chapter is on screen; -1 during the opening and closing cards
  const chapterAt = v => (v >= (cfg.end ?? Infinity) ? -1 : chapters.reduce((c, ch, i) => (v >= ch.t ? i : c), -1));
  const [chapter, setChapter] = useState(() => chapterAt(0));
  // Vimeo reports its time a few times a second; between reports we count on ourselves
  const clock = useRef({ sec: 0, at: 0, playing: false });

  useMotionValueEvent(t, "change", v => {
    const c = chapterAt(v);
    setChapter(prev => (prev === c ? prev : c));
  });

  const post = (method, value) => {
    const w = iframeRef.current && iframeRef.current.contentWindow;
    if (w) w.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), VIMEO);
  };

  // talk to the Vimeo player (its postMessage API)
  useEffect(() => {
    if (!vimeo) return;
    const onMsg = e => {
      if (e.origin !== VIMEO || !iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      let m = e.data;
      if (typeof m === "string") { try { m = JSON.parse(m); } catch { return; } }
      if (!m) return;
      if (m.event === "ready") {
        ["timeupdate", "playProgress", "play", "pause", "seeked"].forEach(ev => post("addEventListener", ev));
        post("getDuration");
      }
      if (m.method === "getDuration" && m.value) setDuration(m.value);
      if (m.event === "timeupdate" || m.event === "playProgress" || m.event === "seeked") {
        const d = m.data || {};
        if (d.duration) setDuration(d.duration);
        if (typeof d.seconds === "number") clock.current = { ...clock.current, sec: d.seconds, at: performance.now() };
      }
      if (m.event === "play") { clock.current = { ...clock.current, playing: true, at: performance.now() }; setPlaying(true); }
      if (m.event === "pause") { clock.current = { ...clock.current, playing: false }; setPlaying(false); }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [vimeo]); // eslint-disable-line react-hooks/exhaustive-deps

  useAnimationFrame((_, dt) => {
    const v = videoRef.current;
    if (v) { t.set(v.currentTime); return; }
    if (vimeo) {
      if (scrubbing.current) return;
      const c = clock.current;
      t.set(clamp(c.sec + (c.playing ? (performance.now() - c.at) / 1000 : 0), 0, dur.current));
      return;
    }
    if (playing && !scrubbing.current) t.set((t.get() + dt / 1000) % dur.current);
  });

  const seek = s => {
    s = clamp(s, 0, dur.current - 0.01);
    t.set(s);
    if (videoRef.current) videoRef.current.currentTime = s;
    if (vimeo) { post("setCurrentTime", s); clock.current = { ...clock.current, sec: s, at: performance.now() }; }
  };
  const toggle = () => {
    const v = videoRef.current;
    if (v) { if (v.paused) v.play(); else v.pause(); }
    else if (vimeo) post(clock.current.playing ? "pause" : "play");
    else setPlaying(p => !p);
  };
  return { chapters, end: cfg.end, video, vimeo, videoRef, iframeRef, post, t, duration, setDuration, dur, chapter, playing, setPlaying, toggle, seek, scrubbing };
}

/* What sits inside the big media box. */
export function ReelScreen({ reel }) {
  const { chapters, chapter, video, vimeo, videoRef, iframeRef, t, playing, toggle, setDuration, setPlaying } = reel;
  const [muted, setMuted] = useState(true);
  const frame = useTransform(t, v => `FRAME ${String(Math.floor(v * FPS)).padStart(4, "0")} · ${FPS} fps`);
  const time = useTransform(t, v => fmt(v));
  if (vimeo) {
    // Vimeo's own controls handle play / sound / fullscreen; our timeline below stays in sync
    const src = `${VIMEO}/video/${vimeo}?autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&dnt=1&api=1`;
    return (
      <div className="reel-screen">
        <iframe ref={iframeRef} className="reel-vimeo" src={src} title="Showreel"
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      </div>
    );
  }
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
              <span>{chapter < 0 ? "zahid" : `chapter ${String(chapter + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`}</span>
              <b>{chapter < 0 ? "showreel" : chapters[chapter].label}</b>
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

/* The title of what's on screen right now, with its time range and a running clock. */
export function ReelNow({ reel }) {
  const { chapters, end, chapter, t, duration } = reel;
  const reduce = useReducedMotion();
  const clock = useTransform(t, v => fmt(v));
  const c = chapters[chapter];
  const until = chapters[chapter + 1]?.t ?? end ?? duration;
  return (
    <div className="reel-now">
      <motion.div key={chapter} className="reel-now-title"
        initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
        <span>{c ? `${String(chapter + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")} · ${fmt(c.t)} – ${fmt(until)}` : "now playing"}</span>
        <b>{c ? c.label : "showreel"}</b>
      </motion.div>
      <div className="reel-now-clock"><motion.span>{clock}</motion.span> / {fmt(duration)}</div>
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
