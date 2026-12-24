import type { CSSProperties } from "react";

/* Hand-built illustration (no images). Stalks grow, leaves unfold, then the field sways gently. */

const STALKS = [
  { x: 46, top: 262, gd: 0.25, sd: 7 },
  { x: 86, top: 206, gd: 0.45, sd: 8 },
  { x: 126, top: 240, gd: 0.2, sd: 6.5 },
  { x: 166, top: 176, gd: 0.55, sd: 7.5 },
  { x: 206, top: 222, gd: 0.35, sd: 8.5 },
  { x: 246, top: 188, gd: 0.65, sd: 7 },
  { x: 286, top: 236, gd: 0.3, sd: 6.8 },
  { x: 326, top: 198, gd: 0.5, sd: 7.8 },
  { x: 362, top: 250, gd: 0.4, sd: 8.2 },
];

const GROUND = 500;

/** A thin grass-like blade: leaves the stem low, arcs out and tapers to a fine point. */
function leaf(x: number, y: number, side: 1 | -1, len: number) {
  const tipX = x + side * len * 0.95;
  const tipY = y - len * 1.05;
  // Outer edge arcs out, inner edge comes back close to it, so the blade is only a few px wide.
  return `M${x} ${y} C${x + side * len * 0.55} ${y - len * 0.2} ${x + side * len * 0.95} ${y - len * 0.55} ${tipX} ${tipY} C${x + side * len * 0.78} ${y - len * 0.52} ${x + side * len * 0.38} ${y - len * 0.3} ${x + side * 1.5} ${y - 5} Z`;
}

function Stalk({ x, top, gd, sd, i }: (typeof STALKS)[number] & { i: number }) {
  const side: 1 | -1 = i % 2 ? 1 : -1;
  const style = { "--gd": `${gd}s`, "--sd": `${sd}s` } as CSSProperties;
  const leafY1 = top + (GROUND - top) * 0.62;
    return (
    <g className="wf-stalk" style={style}>
      <g className="wf-sway" style={style}>
        <path d={`M${x} ${GROUND} C${x + side * 5} ${(GROUND + top) / 2} ${x - side * 3} ${top + 90} ${x} ${top + 62}`} stroke="#f2a900" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <path className="wf-leaf" style={{ "--lo": side > 0 ? "0% 100%" : "100% 100%" } as CSSProperties} d={leaf(x, leafY1, side, 56)} fill="#c48a00" />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const y = top + 16 + k * 8.6;
          const r = 4.3 - k * 0.12;
          return (
            <g key={k} fill="#f2a900">
              <ellipse cx={x - 5} cy={y} rx={r} ry="8" transform={`rotate(-26 ${x - 5} ${y})`} />
              <ellipse cx={x + 5} cy={y} rx={r} ry="8" transform={`rotate(26 ${x + 5} ${y})`} />
              <path d={`M${x - 8} ${y - 5} q-4 -10 -9 -20 M${x + 8} ${y - 5} q4 -10 9 -20`} stroke="#f2a900" strokeWidth="1" fill="none" opacity=".75" />
            </g>
          );
        })}
        <ellipse cx={x} cy={top + 7} rx="4" ry="8.5" fill="#f2a900" />
        <path d={`M${x} ${top} v-24`} stroke="#f2a900" strokeWidth="1" opacity=".75" />
      </g>
    </g>
  );
}

export function WheatField() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" className="block h-full w-full" aria-hidden="true">
      <circle className="wf-sun" cx="296" cy="128" r="52" fill="#f2a900" opacity=".92" />
      <path className="wf-hill" style={{ "--hd": ".15s" } as CSSProperties} d="M0 336 C90 290 180 298 262 324 S380 338 400 318 V500 H0Z" fill="#a8432a" />
      <path className="wf-hill" style={{ "--hd": ".3s" } as CSSProperties} d="M0 388 C110 352 250 356 400 380 V500 H0Z" fill="#0d2a20" />
      {[414, 438, 462].map((y) => (
        <path key={y} d={`M-10 ${y + 20} Q200 ${y - 12} 410 ${y + 16}`} stroke="#1c4a39" strokeWidth="2" fill="none" />
      ))}
      {STALKS.map((s, i) => (
        <Stalk key={s.x} {...s} i={i} />
      ))}
    </svg>
  );
}
