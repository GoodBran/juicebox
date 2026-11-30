import { animate } from 'motion';
import type { TrickDefinition } from '../../core/types';

export const svgGeometryTricks: TrickDefinition[] = [
  // 13. SVG Primitives, Strokes & Gotchas
  {
    id: 'svg-primitives-gotchas',
    number: 13,
    track: 'svg',
    title: 'SVG Primitives & Gotchas',
    subtitle: 'Presentational CSS attributes, `overflow: visible`, DOM paint order (no `z-index`), and `createElementNS`.',
    badge: 'GOTCHA',
    summary:
      'SVG shapes look like HTML tags, but `z-index` is ignored (last in DOM wins), strokes clip at the SVG edge unless `overflow: visible` is set, and dynamically creating shapes requires `document.createElementNS`.',
    whyItWorks:
      'SVG presentational attributes (`fill`, `stroke`, `stroke-width`, `stroke-linecap`) are secretly CSS properties—so you can style and animate them cleanly from CSS, and inherit text color with `currentColor`.',
    keyTakeaways: [
      'SVG ignores `z-index` — reorder DOM elements (or append last) to bring shapes to front.',
      'Add `overflow: visible` to `<svg>` so thick strokes and sparks aren’t chopped off at the box edge.',
      'Use `document.createElementNS("http://www.w3.org/2000/svg", "circle")` instead of `createElement("circle")`.',
    ],
    tags: ['svg', 'primitives', 'stroke', 'z-index', 'createElementNS', 'gotcha'],
    hasNaiveMode: true,
    naiveLabel: 'Gotchas Active',
    trickLabel: 'Fixed ✓',
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'strokeWidth', label: 'Stroke Width', min: 2, max: 14, step: 1, defaultValue: 6, unit: 'px' },
      {
        type: 'select',
        key: 'linecap',
        label: 'stroke-linecap',
        defaultValue: 'round',
        options: [
          { value: 'butt', label: 'butt (flat)' },
          { value: 'round', label: 'round (pill)' },
          { value: 'square', label: 'square (extended)' },
        ],
      },
      {
        type: 'select',
        key: 'mood',
        label: 'Budget Emoji Mood',
        defaultValue: 'smile',
        options: [
          { value: 'smile', label: 'Smiling' },
          { value: 'neutral', label: 'Neutral' },
          { value: 'surprised', label: 'Surprised' },
        ],
      },
    ],
    code: {
      html: `<svg id="emoji" viewBox="0 0 120 120" width="150" height="150">
  <circle cx="60" cy="60" r="52" fill="#FFE500" stroke="#111" stroke-width="6" />
  <circle cx="42" cy="48" r="6" fill="#111" />
  <circle cx="78" cy="48" r="6" fill="#111" />
  <path d="M 38 74 Q 60 94 82 74" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round" />
</svg>
<button id="add" style="margin-top:14px">Add Spark via createElementNS</button>`,
      css: `svg { overflow: visible; }
.spark { stroke: #FF3D8B; stroke-width: 5; stroke-linecap: round; }`,
      js: `const svg = document.getElementById('emoji');
const NS = 'http://www.w3.org/2000/svg';
document.getElementById('add').addEventListener('click', () => {
  const angle = random(0, 360);
  const a = convertPolarToCartesian(angle, 58);
  const b = convertPolarToCartesian(angle, 76);
  const line = document.createElementNS(NS, 'line');
  line.setAttribute('class', 'spark');
  line.setAttribute('x1', (60 + a.x).toFixed(1));
  line.setAttribute('y1', (60 + a.y).toFixed(1));
  line.setAttribute('x2', (60 + b.x).toFixed(1));
  line.setAttribute('y2', (60 + b.y).toFixed(1));
  svg.appendChild(line);
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4">
          <div class="p-6 border-2 border-dashed border-white/30 relative">
            <svg viewBox="0 0 140 140" class="w-44 h-44" data-svg></svg>
          </div>
          <p class="font-mono text-xs text-white/75 m-0 text-center max-w-md" data-note></p>
        </div>
      `;
      const svg = ctx.container.querySelector<SVGSVGElement>('[data-svg]')!;
      const note = ctx.container.querySelector<HTMLElement>('[data-note]')!;

      const draw = () => {
        const st = ctx.getState();
        const sw = Number(st.params.strokeWidth);
        const cap = String(st.params.linecap);
        const mood = String(st.params.mood);
        const naive = st.mode === 'naive';

        svg.style.overflow = naive ? 'hidden' : 'visible';
        const mouth =
          mood === 'smile'
            ? `<path d="M 46 84 Q 70 106 94 84" fill="none" stroke="#111" stroke-width="${sw}" stroke-linecap="${cap}"/>`
            : mood === 'neutral'
              ? `<line x1="48" y1="88" x2="92" y2="88" stroke="#111" stroke-width="${sw}" stroke-linecap="${cap}"/>`
              : `<circle cx="70" cy="88" r="11" fill="#FF3D8B" stroke="#111" stroke-width="${Math.max(3, sw * 0.7)}"/>`;

        const face = `<circle cx="70" cy="70" r="64" fill="#FFE500" stroke="#111" stroke-width="${sw}"/>`;
        const features = `
          <circle cx="50" cy="56" r="7" fill="#111"/>
          <circle cx="90" cy="56" r="7" fill="#111"/>
          ${mouth}
        `;
        const sparks = `
          <line x1="70" y1="-10" x2="70" y2="6" stroke="#00E5FF" stroke-width="${sw}" stroke-linecap="${cap}"/>
          <line x1="138" y1="22" x2="152" y2="12" stroke="#FF3D8B" stroke-width="${sw}" stroke-linecap="${cap}"/>
          <line x1="2" y1="22" x2="-12" y2="12" stroke="#00E676" stroke-width="${sw}" stroke-linecap="${cap}"/>
        `;

        // Naive puts features BEFORE face (proving z-index doesn't save SVG stacking order!) and clips overflow!
        svg.innerHTML = naive
          ? `<g style="z-index:99">${features}</g>${face}${sparks}`
          : `${sparks}${face}${features}`;

        note.textContent = naive
          ? 'Gotchas: overflow:hidden clips the outer sparks & stroke, AND features rendered before the circle disappear despite z-index: 99!'
          : 'Fixed: overflow:visible reveals outer sparks + DOM order paints eyes/mouth on top of the face.';
        ctx.setMetric('overflow', naive ? 'hidden (clips!)' : 'visible');
        ctx.setMetric('Stacking', naive ? 'Eyes first (buried!)' : 'Eyes last (on top)');
      };

      ctx.onUpdate(draw);
      draw();
    },
  },

  // 14. Outlined Text (paint-order)
  {
    id: 'outlined-text-paint-order',
    number: 14,
    track: 'svg',
    title: 'Outlined Text (paint-order)',
    subtitle: 'Stop thick SVG & CSS strokes from eating into thin letterforms using `paint-order: stroke fill`.',
    badge: 'QUICK WIN',
    summary:
      'By default, browsers paint a text’s fill first and draw the stroke centered *over* the fill—swallowing the inner letters as `stroke-width` grows. Setting `paint-order: stroke fill` paints the stroke behind the fill so outlines grow cleanly outward!',
    whyItWorks:
      '`paint-order: stroke fill` reverses the SVG painting pipeline: the full double-width stroke is painted underneath first, then the crisp solid fill sits cleanly on top—leaving only the outer half of the stroke visible.',
    keyTakeaways: [
      'Works on SVG `<text>` AND standard HTML text combined with `-webkit-text-stroke`!',
      'Pair with `stroke-linejoin: round` to prevent jagged miter spikes on sharp letters like W, M, and A.',
      'Double your desired visual outline thickness since the inner half hides under the fill.',
    ],
    tags: ['svg', 'text', 'paint-order', 'stroke', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Default (fill → stroke)',
    trickLabel: 'paint-order: stroke fill ✓',
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'width', label: 'Stroke Width', min: 1, max: 18, step: 1, defaultValue: 9, unit: 'px' },
      {
        type: 'select',
        key: 'linejoin',
        label: 'stroke-linejoin',
        defaultValue: 'round',
        options: [
          { value: 'round', label: 'round (clean)' },
          { value: 'miter', label: 'miter (spiky)' },
          { value: 'bevel', label: 'bevel' },
        ],
      },
    ],
    code: {
      html: `<svg viewBox="0 0 320 110" width="320" height="110">
  <text x="50%" y="62%" text-anchor="middle" dominant-baseline="middle">
    WHIMSY!
  </text>
</svg>`,
      css: `text {
  font-size: 56px;
  font-weight: 800;
  fill: #FFE500;
  stroke: #FF3D8B;
  stroke-width: 10px;
  stroke-linejoin: round;
  /* The magic line: paint stroke UNDER fill */
  paint-order: stroke fill;
}`,
      js: `console.log('Try removing paint-order: stroke fill to see the letters get eaten!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <svg viewBox="0 0 420 130" class="w-full max-w-md h-36 overflow-visible">
            <text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle"
                  font-size="68" font-weight="800" fill="#FFE500" stroke="#FF3D8B" data-txt>
              JUICEBOX!
            </text>
          </svg>
          <code class="font-mono text-xs px-3 py-1.5 border border-white/30 bg-black/40 text-[#00E5FF]" data-rule></code>
        </div>
      `;
      const txt = ctx.container.querySelector<SVGTextElement>('[data-txt]')!;
      const rule = ctx.container.querySelector<HTMLElement>('[data-rule]')!;

      const draw = () => {
        const st = ctx.getState();
        const w = Number(st.params.width);
        const join = String(st.params.linejoin);
        const order = st.mode === 'naive' ? 'fill stroke' : 'stroke fill';
        txt.style.strokeWidth = `${w}px`;
        txt.style.strokeLinejoin = join;
        txt.style.paintOrder = order;
        rule.textContent = `paint-order: ${order}; stroke-width: ${w}px; stroke-linejoin: ${join};`;
        ctx.setMetric('paint-order', order);
        ctx.setMetric('Visible Outer Stroke', st.mode === 'naive' ? 'Eats letter fill!' : `${(w / 2).toFixed(1)}px crisp`);
      };

      ctx.onUpdate(draw);
      draw();
    },
  },

  // 15. viewBox & preserveAspectRatio
  {
    id: 'viewbox-aspect-ratio',
    number: 15,
    track: 'svg',
    title: 'viewBox & Aspect Ratio',
    subtitle: 'Think of `viewBox` as a camera lens cropping and zooming into an infinite vector plane.',
    badge: 'CORE',
    summary:
      'Separating an SVG’s rendered pixel box (`width`/`height`) from its internal coordinate space (`viewBox="minX minY width height"`) lets you zoom, pan, and cleanly control aspect-ratio cropping with `meet`, `slice`, or `none`.',
    whyItWorks:
      'Changing `viewBox` width/height zooms without touching a single shape coordinate; `preserveAspectRatio` dictates whether mismatched containers letterbox (`meet`), crop (`slice`), or stretch (`none`).',
    keyTakeaways: [
      'Smaller `viewBox` width/height = zoomed IN; larger = zoomed OUT.',
      '`xMidYMid meet` fits everything inside (like CSS `object-fit: contain`).',
      '`xMidYMid slice` fills the entire box by cropping edges (like `object-fit: cover`).',
    ],
    tags: ['svg', 'viewBox', 'preserveAspectRatio', 'scaling', 'responsive'],
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'panX', label: 'viewBox min-x', min: -60, max: 120, step: 5, defaultValue: 0 },
      { type: 'range', key: 'panY', label: 'viewBox min-y', min: -40, max: 80, step: 5, defaultValue: 0 },
      { type: 'range', key: 'zoom', label: 'viewBox zoom', min: 0.5, max: 2.2, step: 0.1, defaultValue: 1, unit: '×' },
      { type: 'range', key: 'boxWidth', label: 'Container Width', min: 140, max: 380, step: 10, defaultValue: 300, unit: 'px' },
      {
        type: 'select',
        key: 'par',
        label: 'preserveAspectRatio',
        defaultValue: 'xMidYMid meet',
        options: [
          { value: 'xMidYMid meet', label: 'xMidYMid meet (contain)' },
          { value: 'xMidYMid slice', label: 'xMidYMid slice (cover)' },
          { value: 'xMinYMin meet', label: 'xMinYMin meet (top-left)' },
          { value: 'none', label: 'none (stretch/squish)' },
        ],
      },
    ],
    code: {
      html: `<svg id="flag" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="300" height="200" fill="#FFFDF5" stroke="#111" stroke-width="6"/>
  <circle cx="150" cy="100" r="56" fill="#FF3D8B" stroke="#111" stroke-width="6"/>
  <path d="M 30 170 L 90 120 L 140 160 L 210 95 L 270 170 Z" fill="#00E5FF" opacity="0.55" stroke="#111" stroke-width="4"/>
</svg>`,
      css: `svg {
  width: 280px;
  height: 150px;
  border: 3px dashed #FFE500;
  background: #23283d;
}`,
      js: `console.log('Change preserveAspectRatio to "xMidYMid slice" or "none" to compare!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <div class="border-3 border-dashed border-[#FFE500] bg-black/35 flex items-center justify-center" style="height: 185px;" data-frame>
            <svg class="w-full h-full" data-svg>
              <rect x="0" y="0" width="300" height="200" fill="#FFFDF5" stroke="#111" stroke-width="6"/>
              <path d="M 20 185 L 95 95 L 155 155 L 220 70 L 285 185 Z" fill="#00E5FF" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
              <circle cx="150" cy="88" r="44" fill="#FF3D8B" stroke="#111" stroke-width="6"/>
              <circle cx="245" cy="44" r="18" fill="#FFE500" stroke="#111" stroke-width="4"/>
            </svg>
          </div>
          <code class="font-mono text-xs px-3 py-1.5 border border-white/30 bg-black/40 text-[#FFE500]" data-readout></code>
        </div>
      `;
      const frame = ctx.container.querySelector<HTMLElement>('[data-frame]')!;
      const svg = ctx.container.querySelector<SVGSVGElement>('[data-svg]')!;
      const readout = ctx.container.querySelector<HTMLElement>('[data-readout]')!;

      const draw = () => {
        const st = ctx.getState();
        const zoom = Number(st.params.zoom);
        const vbW = Math.round(300 / zoom);
        const vbH = Math.round(200 / zoom);
        const minX = Math.round(Number(st.params.panX) + (300 - vbW) / 2);
        const minY = Math.round(Number(st.params.panY) + (200 - vbH) / 2);
        const par = String(st.params.par);
        const boxW = Number(st.params.boxWidth);

        frame.style.width = `${boxW}px`;
        svg.setAttribute('viewBox', `${minX} ${minY} ${vbW} ${vbH}`);
        svg.setAttribute('preserveAspectRatio', par);
        readout.textContent = `viewBox="${minX} ${minY} ${vbW} ${vbH}" preserveAspectRatio="${par}"`;
        ctx.setMetric('Container', `${boxW}×185px`);
        ctx.setMetric('viewBox', `${vbW}×${vbH}`);
      };

      ctx.onUpdate(draw);
      draw();
    },
  },

  // 16. Non-Scaling Stroke
  {
    id: 'non-scaling-stroke',
    number: 16,
    track: 'svg',
    title: 'Non-Scaling Stroke',
    subtitle: 'Squish and stretch responsive SVG dividers without distorting stroke thickness.',
    badge: 'QUICK WIN',
    summary:
      'When an SVG stretches with `preserveAspectRatio="none"`, vertical segments collapse paper-thin while horizontal lines stay fat. Adding `vector-effect="non-scaling-stroke"` locks stroke thickness in true CSS pixels regardless of distortion!',
    whyItWorks:
      'Normally SVG applies the `viewBox` scale transform *after* stroking the path. `vector-effect="non-scaling-stroke"` tells the renderer to transform geometry first, then stroke at uniform pixel width.',
    keyTakeaways: [
      'Essential for responsive wave dividers, swoop borders, and resizable chart lines.',
      'Drag the Width slider down to 20% and flip Naive vs. Non-Scaling Stroke to see the difference instantly.',
    ],
    tags: ['svg', 'vector-effect', 'non-scaling-stroke', 'responsive', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Default (Distorts!)',
    trickLabel: 'non-scaling-stroke ✓',
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'widthPct', label: 'Container Width', min: 18, max: 100, step: 2, defaultValue: 36, unit: '%' },
      { type: 'range', key: 'strokeWidth', label: 'Stroke Width', min: 2, max: 12, step: 1, defaultValue: 5, unit: 'px' },
    ],
    code: {
      html: `<div class="card">
  <h3>Squish me!</h3>
  <svg viewBox="0 0 300 80" preserveAspectRatio="none">
    <path
      d="M 10 65 Q 80 5, 150 45 T 290 20"
      fill="none"
      stroke="#FF3D8B"
      stroke-width="6"
      vector-effect="non-scaling-stroke"
    />
  </svg>
</div>`,
      css: `.card { width: 140px; border: 3px solid #111; padding: 12px; background: #fff; resize: horizontal; overflow: auto; }
svg { width: 100%; height: 90px; display: block; }`,
      js: `console.log('Drag the card resize handle or remove vector-effect="non-scaling-stroke"!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-md flex flex-col items-center gap-4">
          <div class="border-3 border-white bg-[#1F253B] p-4 transition-none" style="box-shadow: 5px 5px 0 #000;" data-card>
            <div class="font-mono text-xs text-white/70 mb-2">RESPONSIVE SWOOP CARD</div>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none" class="w-full h-32 block overflow-visible">
              <path d="M 8 85 C 65 5, 125 95, 185 20 S 255 85, 292 18"
                    fill="none" stroke="#00E5FF" stroke-linecap="round" data-path />
              <circle cx="150" cy="52" r="38" fill="none" stroke="#FFE500" data-circle />
            </svg>
          </div>
          <p class="font-mono text-xs text-white/75 m-0 text-center" data-note></p>
        </div>
      `;
      const card = ctx.container.querySelector<HTMLElement>('[data-card]')!;
      const path = ctx.container.querySelector<SVGPathElement>('[data-path]')!;
      const circle = ctx.container.querySelector<SVGCircleElement>('[data-circle]')!;
      const note = ctx.container.querySelector<HTMLElement>('[data-note]')!;

      const draw = () => {
        const st = ctx.getState();
        const pct = Number(st.params.widthPct);
        const sw = Number(st.params.strokeWidth);
        const effect = st.mode === 'naive' ? 'none' : 'non-scaling-stroke';

        card.style.width = `${pct}%`;
        path.setAttribute('stroke-width', String(sw));
        circle.setAttribute('stroke-width', String(sw));
        path.setAttribute('vector-effect', effect);
        circle.setAttribute('vector-effect', effect);

        note.textContent =
          st.mode === 'naive'
            ? 'Notice vertical strokes turning razor-thin while horizontal strokes stay thick!'
            : 'vector-effect="non-scaling-stroke" keeps stroke thickness uniform at every width.';
        ctx.setMetric('Width', `${pct}%`);
        ctx.setMetric('vector-effect', effect);
      };

      ctx.onUpdate(draw);
      draw();
    },
  },

  // 17. SVG Path Commands & Arcs
  {
    id: 'svg-path-arcs',
    number: 17,
    track: 'svg',
    title: 'SVG Path & Arcs',
    subtitle: 'Demystify `M`, `L`, `Q`, `C`, and the notorious 7-argument elliptical `A` arc command.',
    badge: 'CORE',
    summary:
      'Given two points and an ellipse radius `(rx, ry)`, four distinct arcs connect them. Two binary flags—`large-arc-flag` and `sweep-flag`—pick exactly which of the four paths gets drawn.',
    whyItWorks:
      'Syntax: `A rx ry x-axis-rotation large-arc-flag sweep-flag x y`. Seeing both candidate ellipses drawn faintly behind the chosen arc turns the most cryptic SVG command into visual intuition.',
    keyTakeaways: [
      '`large-arc-flag` (0 or 1): choose the shorter (< 180°) or longer (> 180°) arc.',
      '`sweep-flag` (0 or 1): choose counter-clockwise (0) or clockwise (1) direction.',
      'Visit **PathStepper Studio** in the Arcade to step through full multi-command paths!',
    ],
    tags: ['svg', 'path', 'arcs', 'bezier', 'commands'],
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'rx', label: 'Radius X (rx)', min: 30, max: 110, step: 5, defaultValue: 75 },
      { type: 'range', key: 'ry', label: 'Radius Y (ry)', min: 30, max: 110, step: 5, defaultValue: 55 },
      { type: 'range', key: 'rot', label: 'Rotation', min: -90, max: 90, step: 5, defaultValue: 0, unit: '°' },
      { type: 'toggle', key: 'largeArc', label: 'large-arc-flag (0 / 1)', defaultValue: true },
      { type: 'toggle', key: 'sweep', label: 'sweep-flag (0 / 1)', defaultValue: true },
    ],
    code: {
      html: `<svg viewBox="0 0 260 200" width="260" height="200">
  <path id="arc" d="M 70 110 A 70 50 0 1 1 190 110"
        fill="none" stroke="#FF3D8B" stroke-width="7" stroke-linecap="round"/>
  <circle cx="70" cy="110" r="6" fill="#FFE500" stroke="#111" stroke-width="2"/>
  <circle cx="190" cy="110" r="6" fill="#00E5FF" stroke="#111" stroke-width="2"/>
</svg>`,
      css: `svg { border: 3px solid #111; background: #151929; box-shadow: 4px 4px 0 #111; }`,
      js: `console.log('Flip the two 0/1 flags in "A 70 50 0 [large] [sweep] 190 110"!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <svg viewBox="0 0 320 220" class="w-full max-w-sm h-56 border-2 border-white/25 bg-black/35">
            <path data-ghost-00 fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-ghost-01 fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-ghost-10 fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-ghost-11 fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-active fill="none" stroke="#FF3D8B" stroke-width="7" stroke-linecap="round"/>
            <circle cx="95" cy="115" r="7" fill="#FFE500" stroke="#111" stroke-width="2"/>
            <circle cx="225" cy="115" r="7" fill="#00E5FF" stroke="#111" stroke-width="2"/>
            <text x="80" y="138" fill="#FFE500" font-size="11" font-family="monospace">Start</text>
            <text x="212" y="138" fill="#00E5FF" font-size="11" font-family="monospace">End</text>
          </svg>
          <code class="font-mono text-xs px-3 py-1.5 border border-white/30 bg-black/40 text-[#FFE500]" data-d></code>
        </div>
      `;
      const g00 = ctx.container.querySelector<SVGPathElement>('[data-ghost-00]')!;
      const g01 = ctx.container.querySelector<SVGPathElement>('[data-ghost-01]')!;
      const g10 = ctx.container.querySelector<SVGPathElement>('[data-ghost-10]')!;
      const g11 = ctx.container.querySelector<SVGPathElement>('[data-ghost-11]')!;
      const active = ctx.container.querySelector<SVGPathElement>('[data-active]')!;
      const codeOut = ctx.container.querySelector<HTMLElement>('[data-d]')!;

      const draw = () => {
        const st = ctx.getState();
        const rx = Number(st.params.rx);
        const ry = Number(st.params.ry);
        const rot = Number(st.params.rot);
        const large = st.params.largeArc ? 1 : 0;
        const sweep = st.params.sweep ? 1 : 0;

        const mk = (l: number, s: number) => `M 95 115 A ${rx} ${ry} ${rot} ${l} ${s} 225 115`;
        g00.setAttribute('d', mk(0, 0));
        g01.setAttribute('d', mk(0, 1));
        g10.setAttribute('d', mk(1, 0));
        g11.setAttribute('d', mk(1, 1));
        const dStr = mk(large, sweep);
        active.setAttribute('d', dStr);
        codeOut.textContent = `d="${dStr}"`;
        ctx.setMetric('large-arc', String(large));
        ctx.setMetric('sweep', String(sweep));
      };

      ctx.onUpdate(draw);
      draw();
    },
  },

  // 18. SVG Animations: CSS vs. Motion Library
  {
    id: 'svg-motion-animations',
    number: 18,
    track: 'svg',
    title: 'SVG & Motion Library',
    subtitle: 'Animate SVG attributes, Hamburger ↔ X morphs, and Play ↔ Stop transitions using `motion`.',
    badge: 'CORE',
    summary:
      'CSS transitions excel at transforms and strokes, while JavaScript libraries like `motion` let you animate numeric SVG attributes (`ry`, `x1`, `y2`, `rx`) with real spring physics and interruptibility.',
    whyItWorks:
      'Motion uses the Web Animations API for compositor-accelerated transforms when possible, and falls back to a crisp `requestAnimationFrame` loop for SVG geometry attributes like `<ellipse ry>` or `<rect rx>`.',
    keyTakeaways: [
      'Click the 3 classic SVG micro-interactions below: Hamburger ↔ X, Play ↔ Stop, and Blinking Emoji.',
      'All three are animated live using the real `motion` package bundled in this app.',
      'CSS is great for simple state flips; JS (`motion`) shines for springs and dynamic attribute choreography.',
    ],
    tags: ['svg', 'motion', 'hamburger', 'morph', 'javascript', 'waapi'],
    controls: [
      { type: 'range', key: 'stiffness', label: 'Spring Stiffness', min: 100, max: 600, step: 25, defaultValue: 320 },
      { type: 'range', key: 'damping', label: 'Spring Damping', min: 8, max: 35, step: 1, defaultValue: 18 },
      { type: 'action', key: 'toggleAll', label: 'Toggle All 3 Icons' },
    ],
    code: {
      html: `<button id="menu-btn" aria-label="Toggle Menu">
  <svg viewBox="0 0 32 32" width="44" height="44">
    <line id="top" x1="5" y1="9" x2="27" y2="9" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>
    <line id="mid" x1="5" y1="16" x2="27" y2="16" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>
    <line id="bot" x1="5" y1="23" x2="27" y2="23" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>
  </svg>
</button>`,
      css: `#menu-btn { padding: 12px; background: #00E5FF; }
line { transform-box: fill-box; transform-origin: center; transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 180ms; }
.open #top { transform: translateY(7px) rotate(45deg); }
.open #mid { opacity: 0; transform: scaleX(0); }
.open #bot { transform: translateY(-7px) rotate(-45deg); }`,
      js: `const btn = document.getElementById('menu-btn');
btn.addEventListener('click', () => btn.classList.toggle('open'));`,
      react: `import { motion } from 'motion/react';

export function PlayStopButton({ playing, onToggle }) {
  return (
    <button onClick={onToggle}>
      <svg viewBox="0 0 40 40" width="48" height="48">
        <motion.path
          animate={{ d: playing ? 'M 11 11 L 29 11 L 29 29 L 11 29 Z' : 'M 13 9 L 31 20 L 13 31 L 13 20 Z' }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          fill="#FF3D8B"
        />
      </svg>
    </button>
  );
}`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="grid grid-cols-3 gap-5 w-full max-w-lg">
          <button type="button" class="nb-card-sm p-4 flex flex-col items-center gap-3 cursor-pointer" style="background:#FFE500;color:#111;" data-burger>
            <svg viewBox="0 0 40 40" class="w-16 h-16">
              <line data-b1 x1="7" y1="11" x2="33" y2="11" stroke="#111" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center;"/>
              <line data-b2 x1="7" y1="20" x2="33" y2="20" stroke="#111" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center;"/>
              <line data-b3 x1="7" y1="29" x2="33" y2="29" stroke="#111" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center;"/>
            </svg>
            <span class="font-mono text-xs font-bold">MENU ↔ X</span>
          </button>

          <button type="button" class="nb-card-sm p-4 flex flex-col items-center gap-3 cursor-pointer" style="background:#00E5FF;color:#111;" data-playstop>
            <svg viewBox="0 0 40 40" class="w-16 h-16">
              <rect data-ps-shape x="10" y="10" width="20" height="20" rx="10" fill="#FF3D8B" stroke="#111" stroke-width="3" style="transform-box:fill-box;transform-origin:center;"/>
            </svg>
            <span class="font-mono text-xs font-bold" data-ps-label>REC ↔ STOP</span>
          </button>

          <button type="button" class="nb-card-sm p-4 flex flex-col items-center gap-3 cursor-pointer" style="background:#00E676;color:#111;" data-blink>
            <svg viewBox="0 0 48 48" class="w-16 h-16">
              <circle cx="24" cy="24" r="20" fill="#FFE500" stroke="#111" stroke-width="3"/>
              <ellipse data-eye-l cx="17" cy="20" rx="3.2" ry="4.5" fill="#111" style="transform-box:fill-box;transform-origin:center;"/>
              <ellipse data-eye-r cx="31" cy="20" rx="3.2" ry="4.5" fill="#111" style="transform-box:fill-box;transform-origin:center;"/>
              <path d="M 16 30 Q 24 36 32 30" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>
            </svg>
            <span class="font-mono text-xs font-bold">BLINK!</span>
          </button>
        </div>
      `;

      const burgerBtn = ctx.container.querySelector<HTMLButtonElement>('[data-burger]')!;
      const b1 = ctx.container.querySelector<SVGLineElement>('[data-b1]')!;
      const b2 = ctx.container.querySelector<SVGLineElement>('[data-b2]')!;
      const b3 = ctx.container.querySelector<SVGLineElement>('[data-b3]')!;

      const psBtn = ctx.container.querySelector<HTMLButtonElement>('[data-playstop]')!;
      const psShape = ctx.container.querySelector<SVGRectElement>('[data-ps-shape]')!;
      const psLabel = ctx.container.querySelector<HTMLElement>('[data-ps-label]')!;

      const blinkBtn = ctx.container.querySelector<HTMLButtonElement>('[data-blink]')!;
      const eyeL = ctx.container.querySelector<SVGEllipseElement>('[data-eye-l]')!;
      const eyeR = ctx.container.querySelector<SVGEllipseElement>('[data-eye-r]')!;

      let isOpen = false;
      let isRecording = false;

      const getTransition = () => {
        const st = ctx.getState();
        if (st.reducedMotion) return { duration: 0.01 };
        const scale = st.timeScale;
        return {
          type: 'spring' as const,
          stiffness: Number(st.params.stiffness) * scale * scale,
          damping: Number(st.params.damping) * scale,
        };
      };

      const toggleBurger = () => {
        isOpen = !isOpen;
        ctx.sound.playSwitch(isOpen);
        const tr = getTransition();
        animate(b1, { y: isOpen ? 9 : 0, rotate: isOpen ? 45 : 0 }, tr);
        animate(b2, { opacity: isOpen ? 0 : 1, scaleX: isOpen ? 0 : 1 }, { duration: 0.16 / ctx.getState().timeScale });
        animate(b3, { y: isOpen ? -9 : 0, rotate: isOpen ? -45 : 0 }, tr);
        ctx.setMetric('Menu State', isOpen ? 'Open (X)' : 'Closed (☰)');
      };

      const togglePlayStop = () => {
        isRecording = !isRecording;
        ctx.sound.playPop(isRecording ? 1.15 : 0.85);
        const tr = getTransition();
        animate(
          psShape,
          {
            scale: isRecording ? 0.78 : 1,
            rotate: isRecording ? 90 : 0,
            borderRadius: isRecording ? '2px' : '50%',
          },
          tr,
        );
        psShape.setAttribute('rx', isRecording ? '2' : '10');
        psLabel.textContent = isRecording ? 'STOPPING ■' : 'REC ●';
        ctx.setMetric('Rec State', isRecording ? 'Square (Stop)' : 'Circle (Rec)');
      };

      const triggerBlink = () => {
        ctx.sound.playBoop();
        const dur = 0.22 / ctx.getState().timeScale;
        if (ctx.getState().reducedMotion) return;
        animate(eyeL, { scaleY: [1, 0.08, 1] }, { duration: dur, ease: 'easeInOut' });
        animate(eyeR, { scaleY: [1, 0.08, 1] }, { duration: dur, ease: 'easeInOut' });
      };

      burgerBtn.addEventListener('click', toggleBurger);
      psBtn.addEventListener('click', togglePlayStop);
      blinkBtn.addEventListener('click', triggerBlink);

      ctx.onAction('toggleAll', () => {
        toggleBurger();
        togglePlayStop();
        triggerBlink();
      });

      const timer = window.setInterval(() => {
        if (!ctx.getState().reducedMotion) triggerBlink();
      }, 2800);
      ctx.onCleanup(() => window.clearInterval(timer));
      ctx.setMetric('Engine', 'motion (Spring + WAAPI)');
    },
  },
];
