#!/usr/bin/env node
// Transport regression test for usePlayer.
//
// Renders a probe component with react-test-renderer against a fake Audio
// element, then asserts the state machine: play/pause, seek while playing,
// scrub preview + commit + resume, toggle, and restart after `ended`.
// Run with `npm run test:player` (no browser or audio device required).
import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {usePlayer} from '../src/hooks/usePlayer.js';

class FakeAudio {
  constructor(src) {
    this.src = src;
    this.paused = true;
    this.currentTime = 0;
    this.duration = 100;
    this.volume = 1;
    this.playCalls = 0;
    this.listeners = Object.create(null);
  }

  addEventListener(type, fn) {
    (this.listeners[type] ||= []).push(fn);
  }

  removeEventListener(type, fn) {
    const list = this.listeners[type] || [];
    const i = list.indexOf(fn);
    if (i >= 0) list.splice(i, 1);
  }

  play() {
    this.playCalls += 1;
    this.paused = false;
    this.emit('playing');
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
    this.emit('pause');
  }

  load() {
    this.emit('emptied');
  }

  emit(type) {
    for (const fn of [...(this.listeners[type] || [])]) fn({type});
  }
}

globalThis.Audio = FakeAudio;
globalThis.document = {hidden: false, addEventListener() {}, removeEventListener() {}};
globalThis.window = {addEventListener() {}, removeEventListener() {}};
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.requestAnimationFrame = cb => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = id => clearTimeout(id);

const frames = [];
let player;
function Probe() {
  player = usePlayer({total: 100, onFrame: t => frames.push(t), onMeta: () => {}});
  return null;
}

let failures = 0;
const check = (name, condition, detail = '') => {
  console.log(`${condition ? 'ok  ' : 'FAIL'} ${name}${detail ? ` :: ${detail}` : ''}`);
  if (!condition) failures += 1;
};

const renderer = TestRenderer.create(React.createElement(Probe));
await act(async () => {});

check('starts paused', player.status === 'paused', player.status);
check('starts at zero', player.time === 0);

await act(async () => { player.play(); });
check('play() reaches playing', player.status === 'playing', player.status);
check('audio play() called once', player.elRef.current.playCalls === 1);

await act(async () => { player.pause(); });
check('pause() reaches paused', player.status === 'paused', player.status);

await act(async () => { player.play(); });
await act(async () => { player.seek(55); });
check('seek while playing keeps playing', player.status === 'playing', player.status);
check('seek while playing moves clock', Math.abs(player.elRef.current.currentTime - 55) < 1e-6);
await act(async () => { player.pause(); });

await act(async () => { player.seek(40); });
check('seek commits clock', Math.abs(player.elRef.current.currentTime - 40) < 1e-6);
check('seek renders a frame', frames.includes(40));

await act(async () => { player.beginScrub(); });
check('beginScrub enters scrubbing', player.scrubbing === true);
check('beginScrub pauses playback', player.status === 'paused', player.status);

await act(async () => { player.scrubTo(60); });
check('scrubTo previews', player.scrub === 60, player.scrub);
check('scrubTo renders preview frame', frames.includes(60));

await act(async () => { player.endScrub(60); });
check('endScrub commits clock', Math.abs(player.elRef.current.currentTime - 60) < 1e-6);
check('endScrub clears preview', player.scrub === null);
check('endScrub leaves paused', player.status === 'paused', player.status);

await act(async () => { player.play(); });
await act(async () => { player.beginScrub(); });
await act(async () => { player.endScrub(70); });
check('scrub resumes playback', player.status === 'playing', player.status);

await act(async () => { player.toggle(); });
check('toggle pauses', player.status === 'paused', player.status);
await act(async () => { player.toggle(); });
check('toggle resumes', player.status === 'playing', player.status);

await act(async () => { player.elRef.current.emit('ended'); });
check('ended event sets ended', player.status === 'ended', player.status);
await act(async () => { player.play(); });
check('play after ended restarts at zero', player.elRef.current.currentTime === 0 && player.status === 'playing', `${player.elRef.current.currentTime}/${player.status}`);

renderer.unmount();
console.log(failures === 0 ? '\nall player assertions passed' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
