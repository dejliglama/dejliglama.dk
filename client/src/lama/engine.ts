// The animated ASCII face of dejliglama.dk: two rectangular eyes drawn with
// the letters of DEJLIGLAMA, and an oscilloscope the answers ride on.
// It renders straight into DOM nodes every frame; React only owns the shell.

export type Mood = "neutral" | "curious" | "focus" | "happy";

type Expr = { sh: number; dy: number; top: number; sl: number; bot: number };

const MOODS: Record<Mood, [Expr, Expr]> = {
  neutral: [
    { sh: 1, dy: 0, top: 0, sl: 0, bot: 0 },
    { sh: 1, dy: 0, top: 0, sl: 0, bot: 0 },
  ],
  curious: [
    { sh: 0.8, dy: 0.6, top: 0.18, sl: -0.5, bot: 0 },
    { sh: 1.2, dy: -1, top: 0, sl: 0, bot: 0 },
  ],
  focus: [
    { sh: 0.9, dy: 0.3, top: 0.38, sl: 0.55, bot: 0.05 },
    { sh: 0.9, dy: 0.3, top: 0.38, sl: 0.55, bot: 0.05 },
  ],
  happy: [
    { sh: 1.05, dy: -0.4, top: 0, sl: 0, bot: 0.62 },
    { sh: 1.05, dy: -0.4, top: 0, sl: 0, bot: 0.62 },
  ],
};

const clone = (m: [Expr, Expr]): [Expr, Expr] => [{ ...m[0] }, { ...m[1] }];

const COLS = 64; // oscilloscope width in characters
const ROWS = 9;
const MID = 4;
const LINE_MAX = COLS - 6;
const HOLD_MS = 1800; // the last line stays on the wave this long
const FLOAT_MS = 800; // then floats up into the transcript
export const RIDE_TOP = 1.6 + MID; // em, where the ridden line sits
export const WAVE_HEIGHT = ROWS + 1.6; // em

const COLOR = {
  muted: "#b4b4b4",
  q: "#d0d0d0",
  ride: "#f3f3f4",
  dot: "#f1592a",
  stem: "#6b2a14",
  idle: "#2a1610",
};

type Speech = {
  raw: string;
  text: string;
  lines: string[];
  offs: number[];
  total: number;
  g: number; // characters shown so far (fractional)
  streamDone: boolean;
  done: boolean;
  doneAt: number | null;
  settled: boolean;
  fp: number; // float progress 0..1
  mood: Mood;
  t0: number;
  // text to speech
  tts: boolean;
  ttsIdx: number;
  ttsEnd: boolean;
  spokenTo: number;
  speaking: number; // utterances in flight
  onDone?: () => void;
};

type Queued = { text: string; mood: Mood; think: number; onStart?: () => void; onDone?: () => void };

export interface LamaElements {
  eye: HTMLElement;
  wave: HTMLElement;
  ride: HTMLElement;
  past: HTMLElement;
  pastInner: HTMLElement;
  live: HTMLElement;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(raw: string): { lines: string[]; offs: number[]; text: string } {
  const lines: string[] = [];
  let cur = "";
  for (const w of raw.replace(/\s+/g, " ").trim().split(" ")) {
    if (!w) continue;
    let word = w;
    while (word.length > LINE_MAX) {
      if (cur) {
        lines.push(cur);
        cur = "";
      }
      lines.push(word.slice(0, LINE_MAX));
      word = word.slice(LINE_MAX);
    }
    if (!cur) cur = word;
    else if ((cur + " " + word).length > LINE_MAX) {
      lines.push(cur);
      cur = word;
    } else cur += " " + word;
  }
  if (cur) lines.push(cur);
  const offs: number[] = [];
  let n = 0;
  for (const l of lines) {
    offs.push(n);
    n += l.length + 1;
  }
  return { lines, offs, text: lines.join(" ") };
}

export function guessLang(text: string): "da" | "en" {
  if (/[æøåÆØÅ]/.test(text)) return "da";
  const da = (text.match(/\b(og|er|det|jeg|han|ikke|på|med|til|har|hvad|kan)\b/gi) || []).length;
  const en = (text.match(/\b(and|is|the|he|not|with|has|what|can|you|of)\b/gi) || []).length;
  return en > da ? "en" : "da";
}

export class LamaEngine {
  private els: LamaElements;
  private raf = 0;
  private last = 0;
  private now = 0;

  // gaze and expression
  private lx = 0;
  private ly = 0;
  private sx = 0;
  private sy = 0;
  private mx = 0;
  private my = 0;
  private mouseT = -1e9;
  private em = clone(MOODS.neutral);
  private ex = clone(MOODS.neutral);
  private blinkAt = 1800;
  private blinkT = -1;
  private open = 1;
  private idleMood: Mood = "neutral";
  private idleNext = 6000;

  // conversation
  private hist: { t: string; c: string }[] = [];
  private sp: Speech | null = null;
  private queue: Queued[] = [];
  private queueAt: number | null = null;
  private curUntil = -1;
  private thinking = false;
  private thinkMin = 0;
  private pending: { raw: string; done: boolean; onDone?: () => void } | null = null;
  private amp = 0;
  private lastPast = "";

  // inputs from the page
  focus = false;
  typing = false;
  voice = false;

  constructor(els: LamaElements) {
    this.els = els;
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  }

  private loop = (ts: number) => {
    if (!this.last) this.last = ts;
    const dt = Math.min(90, ts - this.last);
    if (dt >= 16) {
      this.last = ts;
      this.tick(dt);
      this.render();
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  pointer(clientX: number, clientY: number) {
    const b = this.els.eye.getBoundingClientRect();
    if (!b.width) return;
    this.mx = Math.max(-1, Math.min(1, (clientX - b.left - b.width / 2) / (b.width / 2)));
    this.my = Math.max(-1, Math.min(1, (clientY - b.top - b.height / 2) / b.height));
    this.mouseT = this.now;
  }

  setVoice(on: boolean) {
    this.voice = on;
    if (!on && window.speechSynthesis) window.speechSynthesis.cancel();
    if (!on && this.sp) {
      this.sp.tts = false;
      this.sp.speaking = 0;
    }
  }

  /** Show the visitor's line and look curious for a moment. */
  userLine(text: string) {
    if (this.sp) this.settle(this.sp);
    this.queue = [];
    this.queueAt = null;
    this.thinking = false;
    this.pending = null;
    this.hist.push({ t: "› " + text, c: COLOR.q });
    this.trimHist();
    this.curUntil = this.now + 700;
  }

  /** The visitor asked something; an answer will be streamed in. */
  ask(text: string) {
    this.userLine(text);
    this.thinking = true;
    this.thinkMin = this.now + 1500; // long enough for the look up and to the left
    this.pending = { raw: "", done: false };
  }

  /** A piece of the streamed answer. */
  feed(delta: string) {
    if (this.thinking && this.pending) this.pending.raw += delta;
    else if (this.sp && !this.sp.streamDone) this.append(this.sp, delta);
  }

  /** The stream has ended. */
  end(onDone?: () => void) {
    if (this.thinking && this.pending) {
      this.pending.done = true;
      this.pending.onDone = onDone;
    } else if (this.sp && !this.sp.streamDone) {
      this.sp.streamDone = true;
      this.sp.onDone = onDone;
    } else onDone?.();
  }

  /** A scripted line from the page itself, queued after whatever is showing. */
  say(text: string, mood: Mood = "neutral", opts: { think?: number; onStart?: () => void; onDone?: () => void } = {}) {
    this.queue.push({ text, mood, think: opts.think ?? 500, onStart: opts.onStart, onDone: opts.onDone });
  }

  private trimHist() {
    if (this.hist.length > 300) this.hist.splice(0, this.hist.length - 300);
  }

  private begin(raw: string, mood: Mood, streamDone: boolean, onDone?: () => void) {
    const sp: Speech = {
      raw: "",
      text: "",
      lines: [],
      offs: [],
      total: 0,
      g: 0,
      streamDone,
      done: false,
      doneAt: null,
      settled: false,
      fp: 0,
      mood,
      t0: this.now,
      tts: false,
      ttsIdx: -1,
      ttsEnd: false,
      spokenTo: 0,
      speaking: 0,
      onDone,
    };
    this.sp = sp;
    this.append(sp, raw);
  }

  private append(sp: Speech, delta: string) {
    sp.raw += delta;
    const w = wrap(sp.raw);
    sp.lines = w.lines;
    sp.offs = w.offs;
    sp.text = w.text;
    sp.total = w.text.length;
  }

  private speakMore(sp: Speech) {
    const S = window.speechSynthesis;
    if (!S || !(window as unknown as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance) return;
    const rest = sp.text.slice(sp.spokenTo);
    let end = -1;
    if (sp.streamDone) end = sp.text.length;
    else {
      const m = rest.match(/^[\s\S]*[.!?…:](?=\s)/);
      if (m) end = sp.spokenTo + m[0].length;
    }
    if (end <= sp.spokenTo) return;
    const chunk = sp.text.slice(sp.spokenTo, end);
    const base = sp.spokenTo;
    sp.spokenTo = end;
    if (!chunk.trim()) return;
    try {
      if (!sp.tts) S.cancel();
      const u = new SpeechSynthesisUtterance(chunk);
      const lang = guessLang(sp.text);
      u.lang = lang === "da" ? "da-DK" : "en-GB";
      const v = S.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang));
      if (v) u.voice = v;
      sp.tts = true;
      sp.speaking++;
      u.onboundary = (e) => {
        sp.ttsIdx = base + e.charIndex + (e.charLength || 1);
      };
      const finish = () => {
        sp.speaking = Math.max(0, sp.speaking - 1);
        sp.ttsIdx = Math.max(sp.ttsIdx, end);
        if (sp.streamDone && sp.spokenTo >= sp.total && sp.speaking === 0) sp.ttsEnd = true;
      };
      u.onend = finish;
      u.onerror = finish;
      S.speak(u);
    } catch {
      /* no speech in this browser */
    }
  }

  private settle(sp: Speech) {
    if (sp.settled) return;
    sp.settled = true;
    if (!sp.done) {
      sp.done = true;
      sp.doneAt = this.now;
      if (this.voice && window.speechSynthesis) window.speechSynthesis.cancel();
    }
    for (const l of sp.lines) this.hist.push({ t: l, c: COLOR.muted });
    this.trimHist();
  }

  private tick(dt: number) {
    this.now += dt;
    const t = this.now;

    // Start the answer once it has begun to arrive and the "thinking" look has played.
    if (this.thinking && this.pending && t >= this.thinkMin && (this.pending.raw.trim() || this.pending.done)) {
      const p = this.pending;
      this.thinking = false;
      this.pending = null;
      this.begin(p.raw, "focus", p.done, p.onDone);
    }
    // Scripted lines wait their turn.
    if (!this.thinking && this.queue.length && (!this.sp || this.sp.settled)) {
      const q = this.queue[0];
      if (this.queueAt === null) this.queueAt = t + q.think;
      if (t >= this.queueAt) {
        this.queueAt = null;
        this.queue.shift();
        q.onStart?.();
        this.begin(q.text, q.mood, true, q.onDone);
      }
    }

    const sp = this.sp;
    const talking = !!sp && !sp.done;

    // Mood
    let mood: Mood;
    let idle = false;
    if (this.typing || t < this.curUntil) mood = "curious";
    else if (this.thinking) mood = "neutral";
    else if (sp && !sp.done) mood = sp.mood;
    else if (sp && sp.doneAt != null && t - sp.doneAt < 1600) mood = "happy";
    else {
      idle = true;
      mood = this.idleMood;
    }
    if (!idle) {
      this.idleMood = "neutral";
      this.idleNext = t + 5000;
    } else if (t > this.idleNext) {
      this.idleMood = this.idleMood === "neutral" ? (Math.random() < 0.5 ? "happy" : "curious") : "neutral";
      this.idleNext = t + (this.idleMood === "neutral" ? 5000 + Math.random() * 7000 : 1400 + Math.random() * 1400);
    }
    const tg = MOODS[mood];
    const km = Math.min(1, dt / 320);
    for (let i = 0; i < 2; i++) {
      const e = this.em[i];
      const x = this.ex[i];
      (Object.keys(e) as (keyof Expr)[]).forEach((k) => {
        e[k] += (tg[i][k] - e[k]) * km;
        x[k] += (e[k] - x[k]) * km;
      });
    }

    // Gaze
    let tx: number;
    let ty: number;
    if (t < this.curUntil) {
      tx = 0;
      ty = 0.7;
    } else if (this.thinking) {
      tx = -0.75;
      ty = -0.9;
    } else if (talking) {
      tx = Math.sin(t / 900) * 0.25;
      ty = 0.15 + Math.sin(t / 1300) * 0.1;
    } else if (this.focus) {
      tx = 0;
      ty = 1;
    } else if (t - this.mouseT < 4000) {
      tx = this.mx;
      ty = this.my;
    } else {
      tx = Math.sin(t / 3400) * 0.6 + Math.sin(t / 7900) * 0.2;
      ty = Math.sin(t / 5100) * 0.35;
    }
    const f = Math.min(1, dt / 280);
    this.sx += (tx - this.sx) * f;
    this.sy += (ty - this.sy) * f;
    this.lx += (this.sx - this.lx) * f;
    this.ly += (this.sy - this.ly) * f;

    // Blink
    if (this.blinkT < 0 && t > this.blinkAt) {
      this.blinkT = 0;
      this.blinkAt = t + 2200 + Math.random() * 4200;
    }
    let o = 1;
    if (this.blinkT >= 0) {
      this.blinkT += dt;
      const b = this.blinkT;
      o = b < 140 ? Math.cos(((b / 140) * Math.PI) / 2) : b < 190 ? 0 : b < 380 ? Math.sin((((b - 190) / 190) * Math.PI) / 2) : 1;
      if (b >= 380) this.blinkT = -1;
    }
    this.open = Math.max(0, o);

    // Typing out the answer
    let at = 0;
    if (sp && talking) {
      if (this.voice && !sp.settled) this.speakMore(sp);
      if (sp.tts && sp.ttsIdx >= 0) sp.g = Math.max(sp.g, Math.min(sp.ttsIdx, sp.total));
      if (!sp.tts || t - sp.t0 > 1500) {
        const backlog = sp.total - sp.g;
        const rate = sp.tts ? 14 : sp.streamDone ? Math.min(90, 30 + backlog * 0.6) : 30;
        sp.g = Math.min(sp.total, sp.g + (dt * rate) / 1000);
      }
      const finished = sp.streamDone && sp.g >= sp.total;
      const ttsOk = !sp.tts || sp.ttsEnd || t - sp.t0 > sp.total * 120;
      if (finished && ttsOk) {
        sp.done = true;
        sp.doneAt = t;
        this.els.live.textContent = sp.text;
        const cb = sp.onDone;
        sp.onDone = undefined;
        cb?.();
      }
      const ch = sp.text[Math.floor(sp.g)] || " ";
      const waiting = !sp.streamDone && sp.g >= sp.total;
      at = waiting ? 0.25 : /[ ,.—:]/.test(ch) ? 0.35 : 0.75 + 0.25 * Math.sin(t / 60);
    }
    if (sp && sp.done && !sp.settled) {
      const e = t - (sp.doneAt ?? t);
      sp.fp = e < HOLD_MS ? 0 : Math.min(1, (e - HOLD_MS) / FLOAT_MS);
      if (e < HOLD_MS) at = 0.14;
      if (sp.fp >= 1) this.settle(sp);
    }
    if (this.thinking) at = 0.06;
    this.amp += (at - this.amp) * Math.min(1, dt / 120);
  }

  private render() {
    const t = this.now;
    const L = "DEJLIGLAMA";
    const l2 = "dejliglama";
    const W = 54;
    const H = 23;
    const cx = (W - 1) / 2;
    const cy = (H - 1) / 2;
    const rw = 34;
    const rh = 9;
    const hx = rw * 0.275;
    const ox = cx + this.lx * (W / 2 - rw / 2 - 3);
    const baseOy = cy + this.ly * (H / 2 - rh / 2 - 3.2);
    const ex = this.ex;
    const open = this.open;

    const cell = (x: number, y: number, ei: number): [string, string] => {
      const p = ex[ei];
      const hy = (rh / 2) * p.sh * open;
      if (hy < 0.3) return ["_", " "];
      const oy = baseOy + p.dy;
      const dx = (x - ox) * 0.55;
      const dy = y - oy;
      const r = Math.min(2.6, hy);
      const qx = Math.abs(dx) - (hx - r);
      const qy = Math.abs(dy) - (hy - r);
      let d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      const inner = (ei === 0 ? dx : -dx) / hx;
      d = Math.max(d, oy - hy + p.top * 2 * hy + p.sl * inner * hy * 0.8 - y);
      d = Math.max(d, y - (oy + hy - p.bot * 2 * hy * Math.max(0, 1 - (dx / hx) * (dx / hx))));
      if (d > 0.45) return ["_", " "];
      const n = (x + y * 3) % 10;
      if (d > -0.05) return ["a", L[n]];
      return d > -0.85 ? ["o", L[n]] : ["i", l2[n]];
    };

    const runs = (
      n: number,
      fn: (i: number) => [string, string],
      open: (k: string, len: number) => string,
      close: (k: string) => string,
    ) => {
      let html = "";
      let key: string | null = null;
      let txt = "";
      const push = () => {
        if (txt && key !== null) html += open(key, txt.length) + esc(txt) + close(key);
      };
      for (let i = 0; i < n; i++) {
        const [k, ch] = fn(i);
        if (k !== key) {
          push();
          key = k;
          txt = "";
        }
        txt += ch;
      }
      push();
      return html;
    };

    let eye = "";
    for (let y = 0; y < H; y++) {
      eye +=
        "<div>" +
        runs(
          W * 2 + 6,
          (i) => (i < W ? cell(i, y, 0) : i < W + 6 ? ["_", " "] : cell(i - W - 6, y, 1)),
          (k) => (k === "_" ? "" : `<span class="e${k}">`),
          (k) => (k === "_" ? "" : "</span>"),
        ) +
        "</div>";
    }
    this.els.eye.innerHTML = eye;

    // Oscilloscope
    const amp = this.amp;
    const hs: number[] = [];
    for (let i = 0; i < COLS; i++) {
      const taper = Math.pow(Math.sin((Math.PI * (i + 0.5)) / COLS), 0.6);
      const w =
        0.55 * Math.sin(i * 0.23 + t * 0.0062) + 0.45 * Math.sin(i * 0.071 - t * 0.0041) + 0.2 * Math.sin(i * 1.7 + t * 0.02);
      hs.push(amp * 4 * w * taper);
    }
    let wave = "";
    for (let r = 0; r < ROWS; r++) {
      wave +=
        "<div>" +
        runs(
          COLS,
          (i) => {
            const rr = MID - Math.round(hs[i]);
            if (r === rr) return ["d", "•"];
            if ((r - MID) * (r - rr) < 0) return ["s", "·"];
            return r === MID ? ["l", "─"] : ["x", " "];
          },
          (k, len) => `<span class="w${k}" style="width:${len}ch">`,
          () => "</span>",
        ) +
        "</div>";
    }
    this.els.wave.innerHTML = wave;

    // The line riding the wave, and the transcript above
    const sp = this.sp;
    let line = "";
    let shown = 0;
    let cur: { t: string; c: string }[] = [];
    let fp = 0;
    if (sp && !sp.settled && sp.lines.length) {
      let li = 0;
      for (let j = 0; j < sp.lines.length; j++) if (sp.g >= sp.offs[j]) li = j;
      line = sp.lines[li];
      shown = Math.floor(sp.g) - sp.offs[li];
      cur = sp.lines.slice(0, li).map((l) => ({ t: l, c: COLOR.muted }));
      fp = sp.fp || 0;
    }
    const E = fp < 0.5 ? 2 * fp * fp : 1 - Math.pow(-2 * fp + 2, 2) / 2;
    const RISE = RIDE_TOP + 3;
    const pad = Math.floor((COLS - line.length) / 2);
    let ride = "";
    for (let i = 0; i < COLS; i++) {
      const j = i - pad;
      const has = j >= 0 && j < line.length && j < shown;
      const y = (-hs[i] - 1.2) * (1 - E) - RISE * E;
      ride += `<span style="transform:translateY(${y.toFixed(2)}em);opacity:${(1 - 0.3 * E).toFixed(2)}">${
        has ? esc(line[j]) : " "
      }</span>`;
    }
    this.els.ride.innerHTML = ride;

    // The whole conversation, scrollable and fully readable. Only lines from
    // well back in the conversation are dimmed a little.
    const past = this.hist
      .concat(cur)
      .map((p, i, a) => {
        const age = a.length - 1 - i;
        return `<div style="color:${p.c};opacity:${age < 30 ? 1 : 0.75}">${esc(p.t)}</div>`;
      })
      .join("");
    if (past !== this.lastPast) {
      const box = this.els.past;
      const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
      this.els.pastInner.innerHTML = past;
      this.lastPast = past;
      if (atBottom) box.scrollTop = box.scrollHeight;
    }
    this.els.pastInner.style.transform = `translateY(${(-1.45 * E).toFixed(2)}em)`;
  }
}
