import { html, render, svg } from 'lit-html';
import {
  formatCubicBezier,
  scoreBezierMatch,
  type CubicBezierTuple,
} from '../core/bezier';
import { parseSvgPathSteps } from '../core/pathParser';
import { bakeLinearSpring, generateSpringCssToken } from '../core/springs';
import { clamp, convertPolarToCartesian, normalize, random, range, sample } from '../core/math';
import { soundEngine } from '../core/sound';
import { router } from '../core/router';
import { progressStore } from '../core/progress';

const TOOLS = [
  { id: 'curve', label: 'Match That Curve!', badge: 'GAME', color: 'var(--nb-yellow)' },
  { id: 'pathstepper', label: 'PathStepper Studio', badge: 'SVG', color: 'var(--nb-cyan)' },
  { id: 'spring-baker', label: 'Spring → linear() Baker', badge: 'CSS', color: 'var(--nb-mint)' },
  { id: 'chaos-lab', label: 'Particle Chaos Lab', badge: 'TOY', color: 'var(--nb-pink)' },
  { id: 'swoop-builder', label: 'Figma Swoop Builder', badge: 'DESIGN', color: 'var(--nb-violet)' },
];

const CURVE_ROUNDS: Array<{ name: string; hint: string; tuple: CubicBezierTuple }> = [
  { name: 'Round 1 · Snappy Ease-Out', hint: 'Starts fast, coasts softly to a stop.', tuple: [0.12, 0.92, 0.28, 1] },
  { name: 'Round 2 · Heavy Ease-In', hint: 'Slow wind-up, rockets toward the finish.', tuple: [0.7, 0.04, 0.95, 0.35] },
  { name: 'Round 3 · Symmetric S-Curve', hint: 'Gentle start, brisk middle, soft landing.', tuple: [0.65, 0, 0.35, 1] },
  { name: 'Round 4 · Playful Overshoot', hint: 'Flies past the finish line (y > 1) and settles back!', tuple: [0.34, 1.56, 0.64, 1] },
  { name: 'Round 5 · Cartoon Anticipation', hint: 'Pulls backward (y < 0) before launching forward.', tuple: [0.68, -0.55, 0.27, 1.45] },
  { name: 'Round 6 · Pure Linear', hint: 'Zero acceleration — constant robot velocity.', tuple: [0.25, 0.25, 0.75, 0.75] },
];

const PATH_PRESETS = [
  {
    name: 'Baseball Cap (Arc)',
    viewBox: '0 0 20 18',
    d: 'M 2 12 L 18 12 A 5 5 0 0 0 6 12',
  },
  {
    name: 'Classic Heart (Cubic)',
    viewBox: '0 0 120 120',
    d: 'M 60 100 C 20 75 10 48 18 30 C 26 12 48 14 60 32 C 72 14 94 12 102 30 C 110 48 100 75 60 100 Z',
  },
  {
    name: 'Lightning Bolt (Lines)',
    viewBox: '0 0 100 120',
    d: 'M 58 8 L 22 64 L 50 64 L 40 112 L 78 52 L 50 52 Z',
  },
  {
    name: 'Organic Swoop (Q + T)',
    viewBox: '0 0 200 100',
    d: 'M 10 75 Q 55 10 100 55 T 190 35',
  },
];

export function mountArcadeView(container: HTMLElement, tool: string): () => void {
  const cleanups: Array<() => void> = [];

  render(
    html`
      <div class="nb-shell py-7 sm:py-9">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div class="flex items-center gap-3">
            <span class="nb-badge nb-badge-pink">Arcade</span>
            <h1 class="ww-display text-3xl sm:text-4xl font-bold tracking-tight m-0">Interactive Studios</h1>
          </div>
        </div>

        <nav class="flex flex-wrap gap-2 mb-6" aria-label="Arcade tools">
          ${TOOLS.map(
            (t) => html`
              <button
                type="button"
                class="nb-btn nb-btn-sm nb-btn-pill"
                style=${tool === t.id
                  ? 'background: var(--nb-pink); color: light-dark(#ffffff, #1c0c14); border-color: transparent;'
                  : ''}
                aria-current=${tool === t.id ? 'page' : 'false'}
                @click=${() => {
                  soundEngine.playClick(true);
                  router.navigate({ view: 'arcade', tool: t.id });
                }}
              >
                <span class="font-mono text-[10px] px-1.5 py-0.5 rounded-full" style="background: rgba(0,0,0,0.12);">${t.badge}</span>
                ${t.label}
              </button>
            `,
          )}
        </nav>

        <div data-tool-mount></div>
      </div>
    `,
    container,
  );

  const host = container.querySelector<HTMLElement>('[data-tool-mount]')!;
  if (tool === 'curve') cleanups.push(mountMatchCurveGame(host));
  else if (tool === 'pathstepper') cleanups.push(mountPathStepper(host));
  else if (tool === 'spring-baker') cleanups.push(mountSpringBaker(host));
  else if (tool === 'chaos-lab') cleanups.push(mountChaosLab(host));
  else cleanups.push(mountSwoopBuilder(host));

  return () => {
    for (const fn of cleanups) fn();
  };
}

// =========================================================================
// 1. MATCH THAT CURVE!
// =========================================================================
function mountMatchCurveGame(host: HTMLElement): () => void {
  let roundIdx = 0;
  let guess: CubicBezierTuple = [0.25, 0.25, 0.75, 0.75];
  let revealed = false;
  let lastScore: number | null = null;
  let toggled = false;
  let dragging: 1 | 2 | null = null;

  const paint = () => {
    const round = CURVE_ROUNDS[roundIdx];
    const [x1, y1, x2, y2] = guess;
    const [tx1, ty1, tx2, ty2] = round.tuple;

    const toSvg = (x: number, y: number) => ({ sx: x * 200, sy: (1 - y) * 200 });
    const g1 = toSvg(x1, y1);
    const g2 = toSvg(x2, y2);
    const t1 = toSvg(tx1, ty1);
    const t2 = toSvg(tx2, ty2);

    render(
      html`
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 nb-card p-5 flex flex-col gap-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="nb-badge nb-badge-yellow">${round.name}</span>
                <p class="text-sm mt-2 mb-0" style="color: var(--nb-muted);">${round.hint}</p>
              </div>
              <div class="flex gap-2">
                <button type="button" class="nb-btn nb-btn-sm nb-btn-cyan" @click=${() => triggerRace()}>
                  ▶ Trigger Both
                </button>
                <button
                  type="button"
                  class="nb-btn nb-btn-sm"
                  @click=${() => {
                    roundIdx = (roundIdx + 1) % CURVE_ROUNDS.length;
                    guess = [0.25, 0.25, 0.75, 0.75];
                    revealed = false;
                    lastScore = null;
                    soundEngine.playSwitch(true);
                    paint();
                  }}
                >
                  Next Round →
                </button>
              </div>
            </div>

            <div class="nb-stage p-5 gap-5 items-stretch" style="min-height: 220px;">
              <div>
                <div class="font-mono text-xs text-[#FB7185] font-semibold mb-1.5">MYSTERY TARGET CURVE</div>
                <div class="h-14 rounded-xl border border-white/15 bg-black/30 p-2 relative">
                  <div class="w-9 h-9 rounded-lg shadow-md" style="background:#FB7185;" data-target-puck></div>
                </div>
              </div>
              <div>
                <div class="font-mono text-xs text-[#FBBF24] font-semibold mb-1.5">YOUR GUESS: ${formatCubicBezier(guess)}</div>
                <div class="h-14 rounded-xl border border-white/15 bg-black/30 p-2 relative">
                  <div class="w-9 h-9 rounded-lg shadow-md" style="background:#FBBF24;" data-guess-puck></div>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                class="nb-btn nb-btn-mint"
                @click=${() => {
                  lastScore = scoreBezierMatch(round.tuple, guess);
                  revealed = true;
                  if (lastScore >= 85) soundEngine.playSuccess();
                  else soundEngine.playPop(0.95);
                  paint();
                }}
              >
                ✓ Check My Curve!
              </button>
              ${lastScore !== null
                ? html`
                    <div class="flex items-center gap-3">
                      <span class="nb-badge ${lastScore >= 85 ? 'nb-badge-mint' : lastScore >= 65 ? 'nb-badge-yellow' : 'nb-badge-orange'} text-base px-3 py-1">
                        Accuracy: ${lastScore}%
                      </span>
                      <span class="font-mono text-xs" style="color: var(--nb-muted);">
                        Target: ${formatCubicBezier(round.tuple)}
                      </span>
                    </div>
                  `
                : html`<span class="font-mono text-xs" style="color: var(--nb-muted);">Drag the cyan & pink handles on the graph →</span>`}
            </div>
          </div>

          <div class="lg:col-span-5 nb-card p-5 flex flex-col items-center gap-4">
            <h2 class="text-sm font-mono font-bold uppercase m-0 self-start">Drag Control Handles (P1 & P2)</h2>
            <svg
              viewBox="-25 -95 250 380"
              class="w-full max-w-xs h-80 rounded-2xl border border-white/10 bg-[#1E1A30] select-none touch-none cursor-crosshair"
              data-curve-svg
              @pointermove=${onPointerMove}
              @pointerup=${() => (dragging = null)}
              @pointerleave=${() => (dragging = null)}
            >
              <rect x="0" y="0" width="200" height="200" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.22)" stroke-dasharray="4 4"/>
              <text x="4" y="-6" fill="rgba(255,255,255,0.5)" font-size="10" font-family="monospace">y = 1.0 (overshoot above)</text>
              <text x="4" y="216" fill="rgba(255,255,255,0.5)" font-size="10" font-family="monospace">y = 0.0 (anticipation below)</text>
              ${revealed
                ? svg`
                    <path
                      d=${`M 0 200 C ${t1.sx} ${t1.sy}, ${t2.sx} ${t2.sy}, 200 0`}
                      fill="none"
                      stroke="#FB7185"
                      stroke-width="4"
                      stroke-dasharray="7 5"
                    />
                  `
                : ''}
              <line x1="0" y1="200" x2=${g1.sx} y2=${g1.sy} stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3"/>
              <line x1="200" y1="0" x2=${g2.sx} y2=${g2.sy} stroke="#34D399" stroke-width="2" stroke-dasharray="4 3"/>
              <path
                d=${`M 0 200 C ${g1.sx} ${g1.sy}, ${g2.sx} ${g2.sy}, 200 0`}
                fill="none"
                stroke="#FBBF24"
                stroke-width="4.5"
                stroke-linecap="round"
              />
              <circle cx="0" cy="200" r="5" fill="#fff"/>
              <circle cx="200" cy="0" r="5" fill="#fff"/>
              <circle
                cx=${g1.sx}
                cy=${g1.sy}
                r="11"
                fill="#38BDF8"
                stroke="#1E1A30"
                stroke-width="2.5"
                style="cursor: grab;"
                @pointerdown=${(e: PointerEvent) => {
                  (e.currentTarget as Element).setPointerCapture(e.pointerId);
                  dragging = 1;
                }}
              />
              <circle
                cx=${g2.sx}
                cy=${g2.sy}
                r="11"
                fill="#34D399"
                stroke="#1E1A30"
                stroke-width="2.5"
                style="cursor: grab;"
                @pointerdown=${(e: PointerEvent) => {
                  (e.currentTarget as Element).setPointerCapture(e.pointerId);
                  dragging = 2;
                }}
              />
            </svg>
            <code class="nb-badge nb-badge-yellow font-mono text-xs px-3 py-1.5">
              ${formatCubicBezier(guess)}
            </code>
          </div>
        </div>
      `,
      host,
    );
  };

  function onPointerMove(e: PointerEvent): void {
    if (!dragging) return;
    const svg = host.querySelector<SVGSVGElement>('[data-curve-svg]');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    // Map client coords into SVG viewBox (-25..225, -95..285)
    const vx = ((e.clientX - rect.left) / rect.width) * 250 - 25;
    const vy = ((e.clientY - rect.top) / rect.height) * 380 - 95;
    const nx = clamp(vx / 200, 0, 1);
    const ny = clamp(1 - vy / 200, -0.75, 1.85);
    if (dragging === 1) guess = [nx, ny, guess[2], guess[3]];
    else guess = [guess[0], guess[1], nx, ny];
    paint();
  }

  function triggerRace(): void {
    const round = CURVE_ROUNDS[roundIdx];
    const targetPuck = host.querySelector<HTMLElement>('[data-target-puck]');
    const guessPuck = host.querySelector<HTMLElement>('[data-guess-puck]');
    if (!targetPuck || !guessPuck) return;

    toggled = !toggled;
    const travel = Math.max(120, targetPuck.parentElement!.clientWidth - 56);
    const dest = toggled ? travel : 0;
    const reduced = progressStore.isReducedMotionSim();
    soundEngine.playWhoosh(toggled ? 1.15 : 0.9);

    targetPuck.style.transition = reduced ? 'none' : `transform 950ms ${formatCubicBezier(round.tuple)}`;
    guessPuck.style.transition = reduced ? 'none' : `transform 950ms ${formatCubicBezier(guess)}`;
    targetPuck.style.transform = `translateX(${dest}px)`;
    guessPuck.style.transform = `translateX(${dest}px)`;
  }

  paint();
  return () => {};
}

// =========================================================================
// 2. PATHSTEPPER STUDIO
// =========================================================================
function mountPathStepper(host: HTMLElement): () => void {
  let presetIdx = 0;
  let dText = PATH_PRESETS[0].d;
  let viewBox = PATH_PRESETS[0].viewBox;
  let stepIdx = 1;

  const paint = () => {
    const steps = parseSvgPathSteps(dText);
    const clampedIdx = steps.length === 0 ? -1 : clamp(stepIdx, 0, steps.length - 1);
    const current = clampedIdx >= 0 ? steps[clampedIdx] : null;
    const vbParts = viewBox.split(/\s+/).map(Number);
    const vbSize = Math.max(vbParts[2] || 100, vbParts[3] || 100);
    const strokeW = Math.max(0.5, vbSize / 35);
    const dotR = Math.max(0.6, vbSize / 34);

    render(
      html`
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 nb-card p-5 flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
              ${PATH_PRESETS.map(
                (p, i) => html`
                  <button
                    type="button"
                    class=${`nb-btn nb-btn-sm ${i === presetIdx ? 'nb-btn-cyan' : ''}`}
                    @click=${() => {
                      presetIdx = i;
                      dText = p.d;
                      viewBox = p.viewBox;
                      stepIdx = 0;
                      soundEngine.playClick(true);
                      paint();
                    }}
                  >
                    ${p.name}
                  </button>
                `,
              )}
            </div>

            <div class="nb-stage p-4" style="min-height: 290px;">
              <svg viewBox=${viewBox} class="w-full max-w-sm h-64 overflow-visible">
                <!-- Faint full path preview -->
                <path d=${dText} fill="none" stroke="rgba(255,255,255,0.18)" stroke-width=${strokeW} stroke-dasharray=${`${strokeW * 1.5} ${strokeW * 1.5}`}/>
                ${current
                  ? svg`
                      <path
                        d=${current.cumulativeD}
                        fill="none"
                        stroke="#38BDF8"
                        stroke-width=${strokeW * 1.4}
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      ${current.controlPoints.map(
                        (cp, idx) => svg`
                          <line
                            x1=${idx === 0 ? current.from.x : current.to.x}
                            y1=${idx === 0 ? current.from.y : current.to.y}
                            x2=${cp.x}
                            y2=${cp.y}
                            stroke="#FBBF24"
                            stroke-width=${strokeW * 0.6}
                            stroke-dasharray=${`${strokeW} ${strokeW}`}
                          />
                          <circle cx=${cp.x} cy=${cp.y} r=${dotR} fill="#FBBF24" stroke="#1E1A30" stroke-width=${strokeW * 0.35}/>
                        `,
                      )}
                      <circle cx=${current.from.x} cy=${current.from.y} r=${dotR * 0.85} fill="#34D399" stroke="#1E1A30" stroke-width=${strokeW * 0.3}/>
                      <circle cx=${current.to.x} cy=${current.to.y} r=${dotR * 1.15} fill="#FB7185" stroke="#1E1A30" stroke-width=${strokeW * 0.35}/>
                    `
                  : ''}
              </svg>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex gap-2">
                <button
                  type="button"
                  class="nb-btn nb-btn-sm"
                  ?disabled=${clampedIdx <= 0}
                  @click=${() => {
                    stepIdx = Math.max(0, clampedIdx - 1);
                    soundEngine.playTick(0.9);
                    paint();
                  }}
                >
                  ← Prev Step
                </button>
                <button
                  type="button"
                  class="nb-btn nb-btn-sm nb-btn-yellow"
                  ?disabled=${clampedIdx >= steps.length - 1}
                  @click=${() => {
                    stepIdx = Math.min(steps.length - 1, clampedIdx + 1);
                    soundEngine.playTick(1.15);
                    paint();
                  }}
                >
                  Next Step →
                </button>
              </div>
              <span class="font-mono text-xs font-bold">
                Step ${clampedIdx + 1} / ${steps.length}
              </span>
            </div>

            ${current
              ? html`
                  <div class="p-3.5 rounded-xl font-mono text-xs" style="background: var(--ww-amber-soft); color: var(--ww-amber-ink);">
                    <strong>${current.command} (${current.name}):</strong> ${current.explanation}
                  </div>
                `
              : ''}
          </div>

          <div class="lg:col-span-5 nb-card p-5 flex flex-col gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="font-mono text-xs font-bold uppercase">Live Path d="..." String (Edit Me!)</span>
              <textarea
                rows="3"
                class="nb-input"
                .value=${dText}
                @input=${(e: Event) => {
                  dText = (e.target as HTMLTextAreaElement).value;
                  paint();
                }}
              ></textarea>
            </label>

            <div class="flex flex-col gap-2 max-h-72 overflow-y-auto">
              ${steps.map(
                (s, idx) => html`
                  <button
                    type="button"
                    class="nb-card-sm px-3 py-2 text-left font-mono text-xs flex items-center justify-between gap-2 cursor-pointer"
                    style=${idx === clampedIdx ? 'background: var(--nb-cyan); color: #111;' : ''}
                    @click=${() => {
                      stepIdx = idx;
                      soundEngine.playClick(true);
                      paint();
                    }}
                  >
                    <span><strong>${idx + 1}. ${s.command}</strong> · ${s.name}</span>
                    <span class="truncate max-w-[140px] opacity-80">${s.rawSegment}</span>
                  </button>
                `,
              )}
            </div>
          </div>
        </div>
      `,
      host,
    );
  };

  paint();
  return () => {};
}

// =========================================================================
// 3. SPRING -> CSS linear() BAKER
// =========================================================================
function mountSpringBaker(host: HTMLElement): () => void {
  let stiffness = 235;
  let damping = 11;
  let mass = 1;
  let tokenName = 'bouncy';
  let toggled = false;
  let copied = false;

  const paint = () => {
    const cfg = { stiffness, damping, mass };
    const baked = bakeLinearSpring(cfg);
    const cssText = generateSpringCssToken(tokenName, cfg);
    const sim = baked.simulation;
    const pathD = sim.samples
      .filter((_, i) => i % 2 === 0 || i === sim.samples.length - 1)
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${(pt.t * 320).toFixed(1)} ${clamp(100 - pt.y * 65, 5, 115).toFixed(1)}`)
      .join(' ');

    render(
      html`
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 nb-card p-5 flex flex-col gap-4">
            <h2 class="text-sm font-mono font-bold uppercase m-0">Spring Physics Parameters</h2>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold"><span>STIFFNESS</span><span class="nb-badge nb-badge-yellow">${stiffness}</span></span>
              <input class="nb-range" type="range" min="40" max="600" step="5" .value=${String(stiffness)} @input=${(e: Event) => { stiffness = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold"><span>DAMPING</span><span class="nb-badge nb-badge-cyan">${damping}</span></span>
              <input class="nb-range" type="range" min="2" max="50" step="1" .value=${String(damping)} @input=${(e: Event) => { damping = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold"><span>MASS</span><span class="nb-badge nb-badge-pink">${mass}</span></span>
              <input class="nb-range" type="range" min="0.3" max="3" step="0.1" .value=${String(mass)} @input=${(e: Event) => { mass = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-mono text-xs font-bold">CSS TOKEN NAME</span>
              <input class="nb-input" type="text" .value=${tokenName} @input=${(e: Event) => { tokenName = (e.target as HTMLInputElement).value; paint(); }}/>
            </label>
            <div class="flex flex-wrap gap-2 pt-1">
              <span class="nb-badge nb-badge-mint">${baked.durationMs}ms</span>
              <span class="nb-badge">${baked.stopCount} linear() stops</span>
              <span class="nb-badge">Overshoot ${sim.overshoot}%</span>
            </div>
          </div>

          <div class="lg:col-span-7 nb-card p-5 flex flex-col gap-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                class="nb-btn nb-btn-yellow"
                @click=${() => {
                  toggled = !toggled;
                  soundEngine.playBoop();
                  const puck = host.querySelector<HTMLElement>('[data-baked-puck]');
                  if (puck) {
                    const dist = Math.max(120, puck.parentElement!.clientWidth - 68);
                    puck.style.transition = progressStore.isReducedMotionSim()
                      ? 'none'
                      : `transform ${baked.durationMs}ms ${baked.linearFunction}`;
                    puck.style.transform = `translateX(${toggled ? dist : 0}px)`;
                  }
                }}
              >
                ▶ Test Baked CSS linear()
              </button>
              <button
                type="button"
                class="nb-btn nb-btn-sm nb-btn-mint"
                @click=${async () => {
                  try {
                    await navigator.clipboard.writeText(cssText);
                    copied = true;
                    soundEngine.playSuccess();
                    paint();
                    window.setTimeout(() => { copied = false; paint(); }, 1500);
                  } catch {}
                }}
              >
                ${copied ? '✓ Copied CSS!' : 'Copy @supports CSS'}
              </button>
            </div>

            <div class="h-16 rounded-2xl border border-white/10 bg-[#1E1A30] p-2.5 flex items-center">
              <div class="w-10 h-10 rounded-xl bg-[#34D399] shadow-md" data-baked-puck></div>
            </div>

            <svg viewBox="0 0 320 120" class="w-full h-32 rounded-2xl border border-white/10 bg-[#1E1A30]">
              <line x1="0" y1="35" x2="320" y2="35" stroke="rgba(255,255,255,0.2)" stroke-dasharray="4 4"/>
              <path d=${pathD} fill="none" stroke="#FBBF24" stroke-width="3.5" stroke-linecap="round"/>
            </svg>

            <pre class="m-0 p-3.5 rounded-2xl border border-white/10 bg-[#181426] text-[#7DD3FC] font-mono text-xs overflow-x-auto max-h-48">${cssText}</pre>
          </div>
        </div>
      `,
      host,
    );
  };

  paint();
  return () => {};
}

// =========================================================================
// 4. PARTICLE CHAOS LAB (Burst, Magic Wand, Rocketship, Falling Emoji)
// =========================================================================
function mountChaosLab(host: HTMLElement): () => void {
  let emitter: 'burst' | 'wand' | 'rocket' | 'emoji' = 'wand';
  let chaos = 65;
  let rocketInterval: number | null = null;

  const paint = () => {
    render(
      html`
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-4 nb-card p-5 flex flex-col gap-4">
            <h2 class="text-sm font-mono font-bold uppercase m-0">Emitter Preset</h2>
            <div class="flex flex-col gap-2">
              ${(
                [
                  { id: 'wand', label: '✨ Magic Wand (Move Pointer!)' },
                  { id: 'burst', label: '💥 Polar Star Burst (Click Anywhere!)' },
                  { id: 'rocket', label: '🚀 Rocketship Exhaust (Auto Jet)' },
                  { id: 'emoji', label: '🎉 Falling Emoji Rain (Click!)' },
                ] as const
              ).map(
                (m) => html`
                  <button
                    type="button"
                    class=${`nb-btn nb-btn-sm justify-start ${emitter === m.id ? 'nb-btn-pink' : ''}`}
                    @click=${() => {
                      emitter = m.id;
                      soundEngine.playSwitch(true);
                      paint();
                      setupRocket();
                    }}
                  >
                    ${m.label}
                  </button>
                `,
              )}
            </div>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold">
                <span>CHAOS INTENSITY</span>
                <span class="nb-badge nb-badge-yellow">${chaos}%</span>
              </span>
              <input class="nb-range" type="range" min="10" max="100" step="5" .value=${String(chaos)} @input=${(e: Event) => { chaos = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
          </div>

          <div class="lg:col-span-8">
            <div
              class="nb-stage cursor-crosshair select-none relative"
              style="min-height: 360px;"
              data-chaos-stage
              @click=${onStageClick}
              @pointermove=${onStageMove}
            >
              ${emitter === 'rocket'
                ? html`<div class="text-5xl select-none relative z-10" style="transform: rotate(-45deg);">🚀</div>`
                : html`
                    <div class="text-center pointer-events-none select-none">
                      <div class="font-bold text-xl mb-1">
                        ${emitter === 'wand'
                          ? 'Wave your cursor across the canvas!'
                          : emitter === 'burst'
                            ? 'Click anywhere to detonate polar bursts!'
                            : 'Click anywhere to shower celebratory emoji!'}
                      </div>
                      <div class="font-mono text-xs opacity-65">Zero leaks — every DOM particle cleans itself up via WAAPI onfinish.</div>
                    </div>
                  `}
            </div>
          </div>
        </div>
      `,
      host,
    );
  };

  let lastWandTs = 0;

  function spawnParticle(stage: HTMLElement, x: number, y: number, dx: number, dy: number, opts: { text?: string; color?: string; size?: number; dur?: number }) {
    const p = document.createElement('span');
    if (opts.text) {
      p.textContent = opts.text;
      p.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${opts.size ?? 20}px;pointer-events:none;z-index:20;`;
    } else {
      const s = opts.size ?? 10;
      p.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;background:${opts.color ?? '#FBBF24'};box-shadow:0 2px 8px rgba(0,0,0,0.3);pointer-events:none;z-index:20;`;
    }
    stage.appendChild(p);
    if (progressStore.isReducedMotionSim()) {
      const t = window.setTimeout(() => p.remove(), 350);
      return t;
    }
    const a = p.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(1.1) rotate(${random(-180, 180)}deg)`, opacity: 0 },
      ],
      { duration: opts.dur ?? 800, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
    a.onfinish = () => p.remove();
    return 0;
  }

  function onStageMove(e: PointerEvent) {
    if (emitter !== 'wand') return;
    const now = performance.now();
    if (now - lastWandTs < normalize(chaos, 10, 100, 65, 16)) return;
    lastWandTs = now;
    const stage = e.currentTarget as HTMLElement;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { x: dx, y: dy } = convertPolarToCartesian(random(0, 360), random(24, normalize(chaos, 10, 100, 45, 95)));
    spawnParticle(stage, x, y, dx, dy + 24, {
      text: sample(['✦', '★', '✧']),
      size: random(14, 24),
      dur: random(550, 950),
    });
  }

  function onStageClick(e: MouseEvent) {
    const stage = e.currentTarget as HTMLElement;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (emitter === 'burst') {
      soundEngine.playBurst(chaos / 80);
      const n = Math.round(normalize(chaos, 10, 100, 10, 34));
      range(n).forEach((i) => {
        const angle = normalize(i, 0, n, 0, 360) + random(-10, 10);
        const { x: dx, y: dy } = convertPolarToCartesian(angle, random(50, normalize(chaos, 10, 100, 90, 175)));
        spawnParticle(stage, x, y, dx, dy, {
          color: sample(['#FBBF24', '#38BDF8', '#FB7185', '#34D399', '#C084FC']),
          size: random(8, 15),
          dur: random(600, 1000),
        });
      });
    } else if (emitter === 'emoji') {
      soundEngine.playSuccess();
      const n = Math.round(normalize(chaos, 10, 100, 6, 20));
      range(n).forEach(() => {
        const { x: dx, y: dy } = convertPolarToCartesian(random(-135, -45), random(65, 145));
        spawnParticle(stage, x, y, dx, dy + 160, {
          text: sample(['🎉', '✨', '⚡', '🔥', '🚀', '💖']),
          size: random(18, 30),
          dur: random(850, 1300),
        });
      });
    }
  }

  function setupRocket() {
    if (rocketInterval) window.clearInterval(rocketInterval);
    rocketInterval = null;
    if (emitter !== 'rocket') return;
    rocketInterval = window.setInterval(() => {
      const stage = host.querySelector<HTMLElement>('[data-chaos-stage]');
      if (!stage || progressStore.isReducedMotionSim()) return;
      const cx = stage.clientWidth / 2;
      const cy = stage.clientHeight / 2 + 24;
      const cone = normalize(chaos, 10, 100, 20, 65);
      range(3).forEach(() => {
        const angle = random(90 - cone / 2, 90 + cone / 2);
        const { x: dx, y: dy } = convertPolarToCartesian(angle, random(75, 150));
        spawnParticle(stage, cx, cy, dx, dy, {
          color: sample(['#FBBF24', '#FB923C', '#FB7185']),
          size: random(8, 16),
          dur: random(420, 720),
        });
      });
    }, 65);
  }

  paint();
  setupRocket();
  return () => {
    if (rocketInterval) window.clearInterval(rocketInterval);
  };
}

// =========================================================================
// 5. FIGMA SWOOP BUILDER
// =========================================================================
function mountSwoopBuilder(host: HTMLElement): () => void {
  let c1x = 140;
  let c1y = 10;
  let c2x = 260;
  let c2y = 135;
  let previewW = 100;
  let nonScaling = true;
  let copied = false;

  const paint = () => {
    const curveD = `M 0 90 C ${c1x} ${c1y}, ${c2x} ${c2y}, 400 50`;
    const fillD = `${curveD} L 400 140 L 0 140 Z`;
    const snippet = `<svg viewBox="0 0 400 140" preserveAspectRatio="none" style="width:100%;height:110px;display:block">
  <path d="${fillD}" fill="#FAF7F0" />
  <path d="${curveD}" fill="none" stroke="#F43F5E" stroke-width="3.5"${nonScaling ? ' vector-effect="non-scaling-stroke"' : ''} />
</svg>`;

    render(
      html`
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 nb-card p-5 flex flex-col gap-4">
            <h2 class="text-sm font-mono font-bold uppercase m-0">Swoop Bézier Handles</h2>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold"><span>HANDLE 1 X / Y</span><span>${c1x}, ${c1y}</span></span>
              <input class="nb-range" type="range" min="0" max="400" .value=${String(c1x)} @input=${(e: Event) => { c1x = Number((e.target as HTMLInputElement).value); paint(); }}/>
              <input class="nb-range" type="range" min="-20" max="150" .value=${String(c1y)} @input=${(e: Event) => { c1y = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold"><span>HANDLE 2 X / Y</span><span>${c2x}, ${c2y}</span></span>
              <input class="nb-range" type="range" min="0" max="400" .value=${String(c2x)} @input=${(e: Event) => { c2x = Number((e.target as HTMLInputElement).value); paint(); }}/>
              <input class="nb-range" type="range" min="-20" max="150" .value=${String(c2y)} @input=${(e: Event) => { c2y = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
            <label class="flex flex-col gap-1">
              <span class="flex justify-between font-mono text-xs font-bold"><span>RESPONSIVE WIDTH TEST</span><span class="nb-badge nb-badge-cyan">${previewW}%</span></span>
              <input class="nb-range" type="range" min="30" max="100" .value=${String(previewW)} @input=${(e: Event) => { previewW = Number((e.target as HTMLInputElement).value); paint(); }}/>
            </label>
            <label class="flex items-center justify-between font-mono text-xs font-bold cursor-pointer">
              <span>vector-effect="non-scaling-stroke"</span>
              <input type="checkbox" class="w-5 h-5" .checked=${nonScaling} @change=${(e: Event) => { nonScaling = (e.target as HTMLInputElement).checked; soundEngine.playSwitch(nonScaling); paint(); }}/>
            </label>
          </div>

          <div class="lg:col-span-7 nb-card p-5 flex flex-col gap-4">
            <div class="flex justify-between items-center">
              <span class="font-mono text-xs font-bold uppercase">Live Section Swoop Preview</span>
              <button
                type="button"
                class="nb-btn nb-btn-sm nb-btn-yellow"
                @click=${async () => {
                  try {
                    await navigator.clipboard.writeText(snippet);
                    copied = true;
                    soundEngine.playSuccess();
                    paint();
                    window.setTimeout(() => { copied = false; paint(); }, 1500);
                  } catch {}
                }}
              >
                ${copied ? '✓ Copied SVG!' : 'Copy SVG Divider'}
              </button>
            </div>

            <div class="nb-stage p-4" style="min-height: 240px;">
              <div class="rounded-2xl border border-white/15 overflow-hidden shadow-xl" style=${`width:${previewW}%; background:#4F46E5;`}>
                <div class="p-4 text-white font-bold text-sm">Hero Section Above</div>
                <svg viewBox="0 0 400 140" preserveAspectRatio="none" class="w-full h-28 block overflow-visible">
                  <path d=${fillD} fill="#FAF7F0"/>
                  <path
                    d=${curveD}
                    fill="none"
                    stroke="#F43F5E"
                    stroke-width="3.5"
                    vector-effect=${nonScaling ? 'non-scaling-stroke' : 'none'}
                  />
                  <line x1="0" y1="90" x2=${c1x} y2=${c1y} stroke="#FB7185" stroke-width="1.5" stroke-dasharray="4 4"/>
                  <line x1="400" y1="50" x2=${c2x} y2=${c2y} stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="4 4"/>
                  <circle cx=${c1x} cy=${c1y} r="6" fill="#FB7185" stroke="#1E1A30" stroke-width="2"/>
                  <circle cx=${c2x} cy=${c2y} r="6" fill="#38BDF8" stroke="#1E1A30" stroke-width="2"/>
                </svg>
                <div class="p-4 bg-[#FAF7F0] text-[#241E2E] font-bold text-sm">Next Section Below</div>
              </div>
            </div>

            <pre class="m-0 p-3.5 rounded-2xl border border-white/10 bg-[#181426] text-[#FCD34D] font-mono text-xs overflow-x-auto">${snippet}</pre>
          </div>
        </div>
      `,
      host,
    );
  };

  paint();
  return () => {};
}
