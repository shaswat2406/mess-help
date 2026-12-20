import { useEffect, useRef } from 'react';

interface DragonLoaderProps {
  variant: 'splash' | 'inline';
  fading?: boolean;
  message?: string;
  onDismiss?: () => void;
  onClickInline?: () => void;
}

const SPINE_COUNT = 26;
const SCALE_COUNT = 20;
const FIN_COUNT = 22;

interface Vec2 {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function computeSpine(t: number): Vec2[] {
  const cx = 180;
  const cy = 180;
  const baseRadius = 102;
  const arcSpan = 1.42 * Math.PI;
  const leadAngle = t * 1.35;

  const raw: { x: number; y: number }[] = [];
  for (let i = 0; i < SPINE_COUNT; i++) {
    const u = i / (SPINE_COUNT - 1); // 0 = tail, 1 = head
    const angle = leadAngle - (1 - u) * arcSpan;
    // Traveling S-wave from head to tail so the body undulates naturally
    const envelope = Math.sin(u * Math.PI * 0.94 + 0.1);
    const undulation = Math.sin(u * 9.6 - t * 4.4) * (13.5 * envelope);
    const r = baseRadius + undulation;
    raw.push({
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    });
  }

  return raw.map((pt, i) => {
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(SPINE_COUNT - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    return {
      x: pt.x,
      y: pt.y,
      tx,
      ty,
      nx: -ty, // points inward toward center in clockwise SVG angle
      ny: tx,
    };
  });
}

function bodyHalfWidth(u: number): number {
  if (u < 0.15) return 2.6 + (u / 0.15) * 6.5;
  if (u < 0.8) return 9.1 + Math.sin(((u - 0.15) / 0.65) * Math.PI) * 5.2;
  return 11.4 - ((u - 0.8) / 0.2) * 2.2;
}

function buildRibbonPath(spine: Vec2[], scaleWidth: number): string {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i < spine.length; i++) {
    const u = i / (spine.length - 1);
    const w = bodyHalfWidth(u) * scaleWidth;
    const p = spine[i];
    const lx = (p.x - p.nx * w).toFixed(1);
    const ly = (p.y - p.ny * w).toFixed(1);
    const rx = (p.x + p.nx * w).toFixed(1);
    const ry = (p.y + p.ny * w).toFixed(1);
    left.push(`${i === 0 ? 'M' : 'L'}${lx} ${ly}`);
    right.unshift(`L${rx} ${ry}`);
  }
  return `${left.join(' ')} ${right.join(' ')} Z`;
}

// Cream underbelly tapers smoothly at tail and neck along the inner (+n) curve
function buildBellyPath(spine: Vec2[]): string {
  const inner: string[] = [];
  const outer: string[] = [];
  const start = 1;
  const end = spine.length - 2;
  for (let i = start; i <= end; i++) {
    const segU = (i - start) / (end - start);
    const taper = Math.pow(Math.sin(segU * Math.PI), 0.55);
    const w = bodyHalfWidth(i / (spine.length - 1)) * taper;
    const p = spine[i];
    const ax = (p.x + p.nx * w * 0.2).toFixed(1);
    const ay = (p.y + p.ny * w * 0.2).toFixed(1);
    const bx = (p.x + p.nx * w * 0.94).toFixed(1);
    const by = (p.y + p.ny * w * 0.94).toFixed(1);
    inner.push(`${i === start ? 'M' : 'L'}${ax} ${ay}`);
    outer.unshift(`L${bx} ${by}`);
  }
  return `${inner.join(' ')} ${outer.join(' ')} Z`;
}

export function DragonLoader({
  variant,
  fading = false,
  message = 'Something delicious is coming...',
  onDismiss,
  onClickInline,
}: DragonLoaderProps) {
  const bodyRef = useRef<SVGPathElement | null>(null);
  const bellyRef = useRef<SVGPathElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const tailRef = useRef<SVGGElement | null>(null);
  const whiskerTopRef = useRef<SVGPathElement | null>(null);
  const whiskerBotRef = useRef<SVGPathElement | null>(null);
  const maneRef = useRef<SVGGElement | null>(null);
  const scaleRefs = useRef<(SVGPathElement | null)[]>([]);
  const finRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyPose = (t: number) => {
      const spine = computeSpine(t);

      if (bodyRef.current) {
        bodyRef.current.setAttribute('d', buildRibbonPath(spine, 1));
      }
      if (bellyRef.current) {
        bellyRef.current.setAttribute('d', buildBellyPath(spine));
      }

      // Golden dorsal fins along the outer (-nx, -ny) ridge, 1:1 on spine 2..23 (zero gaps)
      for (let k = 0; k < FIN_COUNT; k++) {
        const el = finRefs.current[k];
        if (!el) continue;
        const idx = clamp(2 + k, 1, SPINE_COUNT - 2);
        const p = spine[idx];
        const u = idx / (SPINE_COUNT - 1);
        const w = bodyHalfWidth(u);
        const angle = (Math.atan2(p.ty, p.tx) * 180) / Math.PI;
        const scale = 0.62 + Math.sin(u * Math.PI) * 0.42;
        const ox = (p.x - p.nx * (w * 0.86)).toFixed(1);
        const oy = (p.y - p.ny * (w * 0.86)).toFixed(1);
        el.setAttribute(
          'transform',
          `translate(${ox} ${oy}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`,
        );
      }

      // Overlapping vermilion scale arcs along dorsal flank, 1:1 on spine 3..22
      for (let s = 0; s < SCALE_COUNT; s++) {
        const el = scaleRefs.current[s];
        if (!el) continue;
        const idx = clamp(3 + s, 2, SPINE_COUNT - 3);
        const p = spine[idx];
        const u = idx / (SPINE_COUNT - 1);
        const w = bodyHalfWidth(u) * 0.42;
        const angle = (Math.atan2(p.ty, p.tx) * 180) / Math.PI;
        const ox = (p.x - p.nx * w).toFixed(1);
        const oy = (p.y - p.ny * w).toFixed(1);
        el.setAttribute(
          'transform',
          `translate(${ox} ${oy}) rotate(${angle.toFixed(1)})`,
        );
      }

      // 3/4 Profile Dragon Head at leading tip (scaled 1.18x for expressive clarity)
      const headPt = spine[SPINE_COUNT - 1];
      if (headRef.current) {
        const hAngle = (Math.atan2(headPt.ty, headPt.tx) * 180) / Math.PI;
        headRef.current.setAttribute(
          'transform',
          `translate(${headPt.x.toFixed(1)} ${headPt.y.toFixed(1)}) rotate(${hAngle.toFixed(1)}) scale(1.18)`,
        );
      }

      // Flowing mane flutter
      if (maneRef.current) {
        const flutter = Math.sin(t * 5.8) * 6;
        maneRef.current.setAttribute('transform', `rotate(${flutter.toFixed(1)} -4 -2)`);
      }

      // Articulated tail tuft whip
      const tailPt = spine[0];
      if (tailRef.current) {
        const tAngle =
          (Math.atan2(tailPt.ty, tailPt.tx) * 180) / Math.PI + Math.sin(t * 5.1) * 9;
        tailRef.current.setAttribute(
          'transform',
          `translate(${tailPt.x.toFixed(1)} ${tailPt.y.toFixed(1)}) rotate(${tAngle.toFixed(1)})`,
        );
      }

      // Independent flowing cream whiskers
      const w1 = Math.sin(t * 6.0) * 6.5;
      const w2 = Math.cos(t * 5.4) * 7.0;
      if (whiskerTopRef.current) {
        whiskerTopRef.current.setAttribute(
          'd',
          `M 19 -5 C ${16 + w1 * 0.3} ${-20 + w1}, ${-6} ${-28 + w2}, ${-24} ${-20 + w1 * 1.1}`,
        );
      }
      if (whiskerBotRef.current) {
        whiskerBotRef.current.setAttribute(
          'd',
          `M 20 1 C ${15 + w2 * 0.4} ${18 - w2}, ${-6} ${24 - w1}, ${-23} ${15 - w2 * 1.1}`,
        );
      }
    };

    if (reducedMotion) {
      applyPose(0.5);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      applyPose(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const dragonSvg = (
    <svg
      className={variant === 'splash' ? 'dragon-stage-svg' : 'dragon-inline-svg'}
      viewBox="0 0 360 360"
      role="img"
      aria-label="Animated Mess Help mascot dragon"
    >
      <defs>
        <radialGradient id={`pearlGlow-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4d6" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#f0a83a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#cc4a26" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Flowing wind arcs */}
      <g className="dragon-wind-group" fill="none" strokeLinecap="round">
        <path
          className="dragon-wind-arc wind-a"
          d="M 52 178 A 128 128 0 0 1 182 52"
          stroke="#ebb146"
          strokeOpacity="0.34"
          strokeWidth="1.9"
        />
        <path
          className="dragon-wind-arc wind-b"
          d="M 308 182 A 128 128 0 0 1 178 308"
          stroke="#f7ecda"
          strokeOpacity="0.22"
          strokeWidth="1.6"
        />
      </g>

      {/* Decorative drifting golden Kumo clouds */}
      <g className="dragon-kumo kumo-1" transform="translate(46 58)">
        <path
          d="M6 22c-4.5 0-8-3-8-7s3.5-7 8-7c1.6-6.2 7.8-9.5 14.5-8.4C25.8-4.5 34.4-3.5 39 2.5h8.2c5 0 9 3.6 9 8.2s-3.8 8.3-8.8 8.3H6z"
          fill="#ebb146"
          fillOpacity="0.22"
          stroke="#ebb146"
          strokeOpacity="0.64"
          strokeWidth="1.6"
        />
      </g>
      <g className="dragon-kumo kumo-2" transform="translate(246 276)">
        <path
          d="M5 18c-3.8 0-6.5-2.5-6.5-5.8S1.2 6.4 5 6.4c1.3-5.2 6.5-8 12.2-7 4.4-3.5 11.6-2.5 15.4 2.5h6.8c4.2 0 7.6 3 7.6 6.8s-3.2 7-7.4 7H5z"
          fill="#ebb146"
          fillOpacity="0.22"
          stroke="#ebb146"
          strokeOpacity="0.64"
          strokeWidth="1.6"
        />
      </g>

      {/* Center warm luminous pearl */}
      {variant === 'splash' && (
        <g className="dragon-pearl">
          <circle cx="180" cy="180" r="56" fill={`url(#pearlGlow-${variant})`} />
          <circle
            cx="180"
            cy="180"
            r="25"
            fill="#f7ecda"
            stroke="#14110f"
            strokeWidth="2.6"
          />
          <circle cx="173" cy="173" r="6" fill="#ffffff" opacity="0.78" />
        </g>
      )}

      {/* Tail tuft */}
      <g ref={tailRef}>
        <path
          d="M 2 -1 C -9 -10, -21 -8, -27 -2 C -18 -2, -13 2, -24 9 C -14 11, -5 8, 2 2 Z"
          fill="#ebb146"
          stroke="#14110f"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M 0 0 C -7 -4, -14 -3, -17 0 C -11 2, -6 4, 0 1 Z"
          fill="#cc4a26"
        />
      </g>

      {/* Golden dorsal spine fins along outer curve */}
      <g>
        {Array.from({ length: FIN_COUNT }).map((_, k) => (
          <path
            key={k}
            ref={(el) => {
              finRefs.current[k] = el;
            }}
            d="M -6 1 C -3 -10, 1 -13, 5 -7 C 4 -2, 6 0, 7 1 Z"
            fill="#ebb146"
            stroke="#14110f"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Articulated Vermilion Serpentine Body */}
      <path
        ref={bodyRef}
        fill="#cc4a26"
        stroke="#14110f"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Cream-Gold Ribbed Underbelly */}
      <path
        ref={bellyRef}
        fill="#f7ecda"
        fillOpacity="0.94"
        stroke="#14110f"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Traditional Woodblock Scale Texture Arcs */}
      <g fill="none" stroke="#8c260f" strokeWidth="1.7" strokeLinecap="round">
        {Array.from({ length: SCALE_COUNT }).map((_, s) => (
          <path
            key={s}
            ref={(el) => {
              scaleRefs.current[s] = el;
            }}
            d="M -3 -4 A 5 5 0 0 1 -3 4"
          />
        ))}
      </g>

      {/* Expressive 3/4 Profile East Asian Dragon Head */}
      <g ref={headRef}>
        {/* Flowing vermilion & gold mane */}
        <g ref={maneRef}>
          <path
            d="M -2 -9 C -14 -21, -24 -17, -28 -9 C -19 -8, -16 -3, -27 2 C -17 5, -15 9, -24 13 C -13 17, -4 14, 0 7 Z"
            fill="#f7ecda"
            stroke="#14110f"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M -3 -6 C -12 -13, -18 -9, -21 -4 C -14 -2, -13 2, -20 6 C -10 8, -6 6, -1 3 Z"
            fill="#ebb146"
          />
        </g>

        {/* Twin Golden Branched Antler Horns */}
        <path
          d="M -2 -10 C -9 -23, -19 -29, -27 -27 M -13 -21 C -13 -27, -17 -32, -21 -33"
          fill="none"
          stroke="#14110f"
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          d="M -2 -10 C -9 -23, -19 -29, -27 -27 M -13 -21 C -13 -27, -17 -32, -21 -33"
          fill="none"
          stroke="#ebb146"
          strokeWidth="2.9"
          strokeLinecap="round"
        />
        <path
          d="M 2 -11 C -4 -21, -12 -25, -19 -24"
          fill="none"
          stroke="#14110f"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <path
          d="M 2 -11 C -4 -21, -12 -25, -19 -24"
          fill="none"
          stroke="#ebb146"
          strokeWidth="2.3"
          strokeLinecap="round"
        />

        {/* Head silhouette, snout & friendly jaw */}
        <path
          d="M -9 -11 C 1 -16, 15 -14, 24 -7 C 27 -4, 26 -1, 22 1 C 19 2, 16 2, 12 2 L 22 5 C 23 8, 17 11, 8 11 C -1 12, -8 10, -10 4 Z"
          fill="#cc4a26"
          stroke="#14110f"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Cream snout tip, chin beard & playful grin */}
        <path
          d="M 15 -9 C 22 -8, 26 -4, 25 -1 C 23 1, 18 1, 15 0 Z"
          fill="#f7ecda"
          stroke="#14110f"
          strokeWidth="1.5"
        />
        <path
          d="M 11 4 Q 16 6.8 21 4.5"
          fill="none"
          stroke="#14110f"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M 3 10 C 0 15, -5 16, -9 14 C -5 11, -2 10, 3 10 Z"
          fill="#f7ecda"
          stroke="#14110f"
          strokeWidth="1.5"
        />

        {/* Expressive mischievous eye & golden brow */}
        <ellipse
          cx="7.5"
          cy="-6.2"
          rx="4.6"
          ry="3.6"
          fill="#f7ecda"
          stroke="#14110f"
          strokeWidth="1.7"
        />
        <circle cx="8.8" cy="-6.0" r="2.1" fill="#14110f" />
        <circle cx="9.6" cy="-6.9" r="0.8" fill="#ffffff" />
        <path
          d="M 1 -11.5 Q 7 -14.2 13 -10.5"
          fill="none"
          stroke="#ebb146"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Flowing Cream Whiskers */}
        <path
          ref={whiskerTopRef}
          fill="none"
          stroke="#f7ecda"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          ref={whiskerBotRef}
          fill="none"
          stroke="#f7ecda"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );

  if (variant === 'inline') {
    return (
      <button
        type="button"
        className="dragon-inline-pill"
        onClick={onClickInline}
        title="Replay dragon mascot intro"
      >
        {dragonSvg}
        <span className="dragon-inline-text">{message}</span>
      </button>
    );
  }

  return (
    <div
      className={`dragon-splash-overlay ${fading ? 'is-fading' : ''}`}
      role="status"
      aria-live="polite"
      onClick={onDismiss}
    >
      <div className="dragon-splash-inner" onClick={(e) => e.stopPropagation()}>
        <div className="dragon-stage-wrap">{dragonSvg}</div>
        <h2 className="dragon-splash-brand">Mess Help</h2>
        <p className="dragon-splash-msg">{message}</p>
        {onDismiss && (
          <button
            type="button"
            className="dragon-skip-btn"
            onClick={onDismiss}
          >
            Enter Menu
          </button>
        )}
      </div>
    </div>
  );
}
