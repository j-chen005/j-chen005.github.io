import { useEffect, useRef, useState } from 'react';

// Timeline (seconds)
const DRAW_END = 1.15; // worm finishes writing the cursive "JC"
const TRAVEL_END = 1.85; // holds the letters until here, then unwrites them
const COLLAPSE = 0.6; // tail chases the head over this long
const MORPH_START = 1.6; // letters peel off the worm
const MORPH_STAGGER = 0.45;
const MORPH_DUR = 1.05;
const BG_FADE = [2.4, 3.1]; // dark backdrop fades, revealing the hex grid
const END = MORPH_START + MORPH_STAGGER + MORPH_DUR + 0.05;

// Single characters for the scrambling letters.
const GLYPHS = '{}[]<>()/\\|=+-*&%$#@!?;:~^_01λ';
// Code-ish tokens shed by the worm while it travels.
const TOKENS = [
  '{}', '[]', '<>', '()', '=>', '->', '&&', '||', '::', '!=', '==', '++', '--',
  '#!', '$_', '>>', '<<', '/*', '*/', '//', '0x', '01', '10', '%d', '\\n', '?:', '~/', '^=',
];
const PALETTE = [
  [97, 151, 255], // accent blue
  [77, 224, 255], // cyan
  [255, 95, 210], // magenta
  [255, 179, 71], // amber
  [125, 255, 154], // green
  [167, 139, 250], // violet
];
// Cursive, connected "JC" as one stroke of cubic Béziers, in letter-height
// units (y down): entry flourish, J with a lower loop, over the top into a
// curled C, then an exit tail.
const JC_PATH = [
  [[-0.15, 0.55], [0, 0.2], [0.3, -0.05], [0.55, 0]],
  [[0.55, 0], [0.75, 0.05], [0.5, 0.6], [0.45, 1]],
  [[0.45, 1], [0.42, 1.35], [0.25, 1.55], [0.05, 1.5]],
  [[0.05, 1.5], [-0.2, 1.42], [0.15, 1.05], [0.55, 0.85]],
  [[0.55, 0.85], [0.8, 0.7], [0.8, 0.3], [0.85, 0.05]],
  [[0.85, 0.05], [1, -0.25], [1.6, -0.25], [1.75, 0.05]],
  [[1.75, 0.05], [1.83, 0.2], [1.65, 0.25], [1.5, 0.18]],
  [[1.5, 0.18], [1.3, 0.08], [1.05, 0.3], [1.05, 0.6]],
  [[1.05, 0.6], [1.05, 0.95], [1.4, 1.05], [1.65, 0.98]],
  [[1.65, 0.98], [1.85, 0.9], [2, 0.78], [2.1, 0.72]],
];
const JC_BOUNDS = { x: -0.17, y: -0.2, w: 2.3, h: 1.75 };
const BG = [8, 8, 8];

const rand = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randGlyph = () => pick(GLYPHS);
const randToken = () => (Math.random() < 0.6 ? pick(TOKENS) : randGlyph());
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function parseRgb(str) {
  const m = str.match(/[\d.]+/g) || [255, 255, 255];
  return [+m[0], +m[1], +m[2], m[3] !== undefined ? +m[3] : 1];
}

// Every visible character inside `root`, with its on-screen box and font.
function measureTargets(root, ctx) {
  const out = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;
  while ((node = walker.nextNode())) {
    const cs = getComputedStyle(node.parentElement);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const color = parseRgb(cs.color);
    const size = parseFloat(cs.fontSize);
    ctx.font = font;
    const text = node.textContent;
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const metrics = ctx.measureText(text[i]);
      const ascent = metrics.fontBoundingBoxAscent ?? size * 0.8;
      out.push({ ch: text[i], x: r.left, y: r.top + ascent, font, size, color, family: cs.fontFamily, weight: cs.fontWeight });
    }
  }
  return out;
}

export default function Intro({ onDone, targetRef }) {
  const canvasRef = useRef(null);
  const skipRef = useRef(() => {});
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, stars = [], crosses = [], dust = [];
    let path = [], pathLen = 0, letterH = 100;
    const shed = [];
    let letters = null;
    let lastBody = [];
    let raf, start = null, last = 0, finished = false;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = (W * H) / 1e6;
      stars = Array.from({ length: Math.round(900 * area) }, () => ({
        x: rand(0, W), y: rand(0, H), r: rand(0.3, 1.1), a: rand(0.2, 0.8), p: rand(0, 6.28),
      }));
      crosses = Array.from({ length: Math.round(140 * area) }, () => ({
        x: rand(0, W), y: rand(0, H), s: rand(2.5, 5.5), p: rand(0, 6.28),
        c: Math.random() < 0.35 ? pick(PALETTE) : [255, 255, 255],
      }));
      dust = Array.from({ length: Math.round(160 * area) }, () => ({
        x: rand(0, W), y: rand(0, H), r: rand(0.6, 1.6), p: rand(0, 6.28),
      }));
      buildPath();
    }

    // Sample the Bézier stroke into a polyline with cumulative arc length.
    function buildPath() {
      letterH = Math.min((H * 0.55) / JC_BOUNDS.h, (W * 0.8) / JC_BOUNDS.w);
      const ox = (W - JC_BOUNDS.w * letterH) / 2 - JC_BOUNDS.x * letterH;
      const oy = (H - JC_BOUNDS.h * letterH) / 2 - JC_BOUNDS.y * letterH;
      path = [];
      let len = 0;
      JC_PATH.forEach(([p0, c1, c2, p3], si) => {
        for (let i = si === 0 ? 0 : 1; i <= 40; i++) {
          const t = i / 40, u = 1 - t;
          const bx = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
          const by = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
          const x = ox + bx * letterH, y = oy + by * letterH;
          if (path.length) {
            const prev = path[path.length - 1];
            len += Math.hypot(x - prev.x, y - prev.y);
          }
          path.push({ x, y, s: len });
        }
      });
      pathLen = len;
    }

    function pointAt(sv) {
      let lo = 0, hi = path.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (path[mid].s <= sv) lo = mid; else hi = mid;
      }
      const a = path[lo], b = path[hi];
      const f = b.s > a.s ? clamp01((sv - a.s) / (b.s - a.s)) : 0;
      return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
    }

    function spawnLetters() {
      const targets = targetRef?.current ? measureTargets(targetRef.current, ctx) : [];
      const body = lastBody.length ? lastBody : [{ x: W / 2, y: H / 2, r: 20 }];
      letters = targets.map((tg) => {
        const s = body[Math.floor(Math.random() * body.length)];
        const ang = rand(0, Math.PI * 2);
        const d = Math.sqrt(Math.random()) * s.r;
        return {
          ...tg,
          fx: s.x + Math.cos(ang) * d,
          fy: s.y + Math.sin(ang) * d,
          fsize: rand(12, 26),
          delay: Math.random() * MORPH_STAGGER,
          curve: rand(-0.25, 0.25),
          glyph: randGlyph(),
          from: Math.random() < 0.6 ? pick(PALETTE) : [200, 200, 200],
          nextSwap: 0,
        };
      });
    }

    function finish() {
      if (finished) return;
      finished = true;
      onDone?.();
      setGone(true);
    }

    function frame(now) {
      if (start === null) start = now;
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      const m = Math.min(W, H);

      ctx.clearRect(0, 0, W, H);
      const bgA = 1 - easeInOut(clamp01((t - BG_FADE[0]) / (BG_FADE[1] - BG_FADE[0])));
      ctx.fillStyle = `rgba(${BG[0]},${BG[1]},${BG[2]},${bgA})`;
      ctx.fillRect(0, 0, W, H);

      // The head writes along the stroke; at the end the tail chases it, unwriting.
      const collapse = easeInOut(clamp01((t - TRAVEL_END) / COLLAPSE));
      const sHead = pathLen * easeInOut(clamp01(t / DRAW_END));
      const sTail = pathLen * collapse;
      const step = letterH * 0.04;
      const baseR = letterH * 0.075;

      const body = [];
      const n = Math.max(0, Math.floor((sHead - sTail) / step));
      for (let k = 0; k <= n && sHead > sTail; k++) {
        const sv = sTail + k * step;
        const p = pointAt(sv);
        const ends = Math.min(1, k / 5, (n - k) / 5);
        const taper = 0.45 + 0.55 * ends;
        const lump = 1 + 0.16 * Math.sin(sv / (letterH * 0.06) - t * 7);
        body.push({ x: p.x, y: p.y, r: baseR * taper * lump });
      }
      if (body.length) lastBody = body;

      for (const d of dust) {
        ctx.fillStyle = `rgba(255,255,255,${(0.12 + 0.12 * Math.sin(t * 2 + d.p)) * bgA})`;
        ctx.fillRect(d.x + Math.sin(t + d.p) * 4, d.y - t * 6, d.r, d.r);
      }

      if (body.length) {
        ctx.save();
        ctx.beginPath();
        for (const s of body) {
          ctx.moveTo(s.x + s.r, s.y);
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        }
        ctx.clip();

        const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, m * 0.6);
        g.addColorStop(0, '#141826');
        g.addColorStop(1, '#0b0c12');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Drifting colored nebula glows inside the body.
        ctx.globalCompositeOperation = 'lighter';
        PALETTE.forEach((c, i) => {
          const a = t * 0.7 + i * 1.05;
          const nx = W / 2 + Math.cos(a) * m * 0.28;
          const ny = H / 2 + Math.sin(a * 1.3) * m * 0.24;
          const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, m * 0.22);
          ng.addColorStop(0, rgba(c, 0.22));
          ng.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = ng;
          ctx.fillRect(0, 0, W, H);
        });
        ctx.globalCompositeOperation = 'source-over';

        for (const s of stars) {
          ctx.fillStyle = `rgba(255,255,255,${s.a * (0.6 + 0.4 * Math.sin(t * 4 + s.p))})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.lineWidth = 1.4;
        for (const c of crosses) {
          const s = c.s * (0.7 + 0.3 * Math.sin(t * 5 + c.p));
          ctx.strokeStyle = rgba(c.c, 0.9);
          ctx.beginPath();
          ctx.moveTo(c.x - s, c.y); ctx.lineTo(c.x + s, c.y);
          ctx.moveTo(c.x, c.y - s); ctx.lineTo(c.x, c.y + s);
          ctx.stroke();
        }

        for (let f = 0; f < 5; f++) {
          const k = Math.floor(((f + 0.5) / 5) * body.length);
          const a = body[k], b = body[Math.min(body.length - 1, k + 1)];
          if (!a || !b) continue;
          const ang = Math.atan2(a.y - b.y, a.x - b.x);
          const len = a.r * 0.75, wid = a.r * 0.16;
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(ang);
          ctx.globalCompositeOperation = 'lighter';
          const c1 = PALETTE[f % PALETTE.length], c2 = PALETTE[(f + 3) % PALETTE.length];
          [[rgba(c1, 0.6), -wid * 0.9], [rgba(c2, 0.6), wid * 0.9], ['rgba(255,255,255,0.95)', 0]]
            .forEach(([col, off]) => {
              const lg = ctx.createRadialGradient(off, 0, 0, off, 0, len);
              lg.addColorStop(0, col);
              lg.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = lg;
              ctx.beginPath();
              ctx.ellipse(off, 0, len, wid, 0, 0, Math.PI * 2);
              ctx.fill();
            });
          ctx.restore();
        }
        ctx.restore();

        // Decorative glyphs shed from the tail while the worm travels.
        if (t < MORPH_START && Math.random() < dt * 40) {
          const s = body[Math.floor(rand(body.length * 0.4, body.length))];
          if (s) {
            const ang = Math.atan2(s.y - H / 2, s.x - W / 2) + rand(-0.6, 0.6);
            const sp = rand(10, 45);
            shed.push({
              x: s.x + rand(-s.r, s.r), y: s.y + rand(-s.r, s.r),
              vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
              ch: randToken(), size: rand(11, 24), life: 0, max: rand(1.0, 1.8),
              color: Math.random() < 0.5 ? pick(PALETTE) : Array(3).fill(Math.round(rand(110, 230))),
            });
          }
        }
      }

      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'center';
      for (let i = shed.length - 1; i >= 0; i--) {
        const gl = shed[i];
        gl.life += dt;
        if (gl.life > gl.max) { shed.splice(i, 1); continue; }
        gl.x += gl.vx * dt;
        gl.y += gl.vy * dt;
        const fadeOut = t > MORPH_START ? 1 - clamp01((t - MORPH_START) / 0.4) : 1;
        const a = Math.sin(Math.PI * (gl.life / gl.max)) * fadeOut;
        ctx.font = `600 ${gl.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.fillStyle = rgba(gl.color, a);
        ctx.fillText(gl.ch, gl.x, gl.y);
      }

      // Letters: scrambling glyphs that fly from the worm into the real page text.
      if (t >= MORPH_START && !letters) spawnLetters();
      if (letters) {
        ctx.textAlign = 'left';
        for (const L of letters) {
          const p = clamp01((t - MORPH_START - L.delay) / MORPH_DUR);
          const e = easeInOut(p);
          const appear = clamp01((t - MORPH_START) / 0.25);
          const dx = L.x - L.fx, dy = L.y - L.fy;
          const bend = Math.sin(Math.PI * e) * L.curve;
          const x = lerp(L.fx, L.x, e) - dy * bend;
          const y = lerp(L.fy, L.y, e) + dx * bend;
          const settled = p > 0.72;
          if (!settled && t >= L.nextSwap) {
            L.glyph = randGlyph();
            L.nextSwap = t + rand(0.04, 0.09);
          }
          const size = lerp(L.fsize, L.size, e);
          const r = Math.round(lerp(L.from[0], L.color[0], e));
          const gg = Math.round(lerp(L.from[1], L.color[1], e));
          const b = Math.round(lerp(L.from[2], L.color[2], e));
          const a = appear * lerp(0.85, L.color[3], e);
          ctx.font = settled
            ? L.font
            : `${L.weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.fillStyle = `rgba(${r},${gg},${b},${a})`;
          ctx.fillText(settled ? L.ch : L.glyph, x, y);
        }
      }

      if (t >= END) finish();
      else raf = requestAnimationFrame(frame);
    }

    const skip = () => finish();
    skipRef.current = skip;
    resize();
    ctx.fillStyle = `rgb(${BG.join(',')})`;
    ctx.fillRect(0, 0, W, H);
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', skip);
    // Wait for web fonts so letter positions match the real text.
    document.fonts.ready.then(() => { raf = requestAnimationFrame(frame); });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', skip);
    };
  }, [onDone, targetRef]);

  if (gone) return null;
  return (
    <div
      onClick={() => skipRef.current()}
      className="fixed inset-0 z-50 cursor-pointer"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}
