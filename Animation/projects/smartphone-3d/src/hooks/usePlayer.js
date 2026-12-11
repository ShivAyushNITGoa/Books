// Transport + frame loop for the documentary.
//
// The audio element is the master clock. This hook owns it, exposes a tiny
// status model (loading | playing | paused | ended | error), and calls
// onFrame(t) once per animation frame while playing so the renderer always
// draws the exact time the voice is at. Scrubbing previews frames immediately
// and commits a single seek.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';

const SRC = '/audio/vo-full.mp3';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function usePlayer({total = 0, onFrame, onMeta} = {}) {
  const el = useMemo(() => {
    const audio = new Audio(SRC);
    audio.preload = 'auto';
    // Keep the element in the document (hidden) so external tools — the frame
    // renderer, devtools — can seek it and observe metadata; a detached
    // HTMLAudioElement is invisible to document.querySelector.
    audio.style.display = 'none';
    if (audio.parentNode !== document.body) document.body.appendChild(audio);
    return audio;
  }, []);
  const elRef = useRef(el);
  elRef.current = el;

  const [status, setStatus] = useState('paused');
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(total || 0);
  const [scrub, setScrub] = useState(null);
  const [scrubbing, setScrubbing] = useState(false);

  const statusRef = useRef(status);
  statusRef.current = status;
  const scrubbingRef = useRef(false);
  const resumeRef = useRef(false);
  const commitTimer = useRef(0);
  const runToken = useRef(0);

  const play = useCallback(async () => {
    if (statusRef.current === 'playing' || statusRef.current === 'loading') return;
    if (statusRef.current === 'ended') {
      el.currentTime = 0;
      setTime(0);
    }
    const token = ++runToken.current;
    setStatus('loading');
    try {
      await el.play();
      if (token !== runToken.current || el.paused) return;
      setStatus('playing');
    } catch {
      if (token !== runToken.current) return;
      setStatus('paused');
    }
  }, [el]);

  const pause = useCallback(() => {
    runToken.current += 1;
    el.pause();
    setStatus('paused');
  }, [el]);

  const toggle = useCallback(() => {
    if (statusRef.current === 'playing' || statusRef.current === 'loading') pause();
    else play();
  }, [play, pause]);

  const seek = useCallback((t, commit = true) => {
    const next = clamp(t, 0, duration);
    if (commit) {
      el.currentTime = next;
      setTime(next);
      setScrub(null);
    }
    onFrame?.(next);
    onMeta?.(next);
  }, [el, duration, onFrame, onMeta]);

  const scrubTo = useCallback((t) => {
    const next = clamp(t, 0, duration);
    setScrub(next);
    onFrame?.(next);
    onMeta?.(next);
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => {
      if (scrubbingRef.current) return;
      el.currentTime = next;
      setTime(next);
      setScrub(null);
    }, 180);
  }, [el, duration, onFrame, onMeta]);

  const beginScrub = useCallback(() => {
    scrubbingRef.current = true;
    setScrubbing(true);
    resumeRef.current = statusRef.current === 'playing';
    if (statusRef.current === 'playing') pause();
  }, [pause]);

  const endScrub = useCallback((t) => {
    clearTimeout(commitTimer.current);
    scrubbingRef.current = false;
    setScrubbing(false);
    seek(t, true);
    if (resumeRef.current) {
      resumeRef.current = false;
      play();
    }
  }, [seek, play]);

  const retry = useCallback(() => {
    el.load();
    setStatus('paused');
  }, [el]);

  // --- audio element events ---------------------------------------------
  useEffect(() => {
    const onMeta = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) setDuration(el.duration);
    };
    const onPlaying = () => setStatus('playing');
    const onWaiting = () => setStatus(s => (s === 'playing' ? 'loading' : s));
    const onPause = () => setStatus(s => (s === 'ended' ? s : 'paused'));
    const onEnded = () => setStatus('ended');
    const onError = () => setStatus('error');
    const onSeeked = () => onFrame?.(el.currentTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('seeked', onSeeked);
    el.addEventListener('playing', onPlaying);
    el.addEventListener('waiting', onWaiting);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('waiting', onWaiting);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
      el.removeEventListener('seeked', onSeeked);
    };
  }, [el]);

  // --- frame loop --------------------------------------------------------
  useEffect(() => {
    if (status !== 'playing') return undefined;
    let raf = 0;
    let lastUi = 0;
    const tick = (now) => {
      if (el.paused) {
        setStatus('paused');
        return;
      }
      const t = el.currentTime;
      onFrame?.(t);
      if (now - lastUi > 90) {
        lastUi = now;
        setTime(t);
        onMeta?.(t);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, el, onFrame, onMeta]);

  // --- lifecycle ---------------------------------------------------------
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && statusRef.current === 'playing') pause();
    };
    const onPointerUp = () => {
      if (scrubbingRef.current) {
        scrubbingRef.current = false;
        setScrubbing(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [pause]);

  return {
    elRef,
    status,
    time,
    duration,
    scrub,
    scrubbing,
    play,
    pause,
    toggle,
    seek,
    scrubTo,
    beginScrub,
    endScrub,
    retry,
  };
}
