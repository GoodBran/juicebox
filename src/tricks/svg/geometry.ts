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
    realWorldExamples: [
      {
        product: 'Lucide Icons',
        where: 'Open-source 24×24 SVG icon system',
        detail:
          'Uses consistent `stroke-linecap="round"`, `stroke-linejoin="round"`, and `stroke="currentColor"` so icons inherit text color and scale cleanly across themes.',
        url: 'https://lucide.dev',
      },
      {
        product: 'Heroicons',
        where: 'Tailwind CSS official icon library',
        detail:
          'Relies on presentational SVG attributes so utility classes like `text-amber-400` or `stroke-2` style inline icons directly from CSS without touching path markup.',
        url: 'https://heroicons.com',
      },
      {
        product: 'Figma Dev Mode',
        where: 'Vector SVG export & DOM handoff',
        detail:
          'Exported illustrations frequently clip outer strokes or glows until engineers add `overflow="visible"` and rely on DOM order (matching Figma’s layer stack) instead of `z-index`.',
        url: 'https://www.figma.com',
      },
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
  <circle cx="60" cy="60" r="52" fill="#FBBF24" stroke="#261605" stroke-width="6" />
  <circle cx="42" cy="48" r="6" fill="#261605" />
  <circle cx="78" cy="48" r="6" fill="#261605" />
  <path d="M 38 74 Q 60 94 82 74" fill="none" stroke="#261605" stroke-width="6" stroke-linecap="round" />
</svg>
<button id="add" style="margin-top:14px">Add Spark via createElementNS</button>`,
      css: `svg { overflow: visible; }
.spark { stroke: #FB7185; stroke-width: 5; stroke-linecap: round; }`,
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
      const uid = `emo-${Math.random().toString(36).slice(2, 7)}`;
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5">
          <div class="p-7 rounded-2xl border border-white/15 bg-[#1E1A30]/75 shadow-[0_14px_30px_rgba(0,0,0,0.34)] relative flex items-center justify-center">
            <svg viewBox="0 0 140 140" class="w-44 h-44 rounded-xl" style="outline: 1.5px dashed rgba(250, 247, 240, 0.28); outline-offset: 2px;" data-svg></svg>
          </div>
          <p class="font-mono text-xs text-[#FAF7F0]/80 m-0 text-center max-w-md px-3.5 py-2 rounded-xl border border-white/15 bg-[#1E1A30]/75" data-note></p>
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
        const defs = `
          <defs>
            <radialGradient id="${uid}-face" cx="38%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#FDE68A"/>
              <stop offset="55%" stop-color="#FBBF24"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </radialGradient>
            <filter id="${uid}-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.32"/>
            </filter>
          </defs>
        `;
        const mouth =
          mood === 'smile'
            ? `<path d="M 46 84 Q 70 106 94 84" fill="none" stroke="#261605" stroke-width="${sw}" stroke-linecap="${cap}"/>`
            : mood === 'neutral'
              ? `<line x1="48" y1="88" x2="92" y2="88" stroke="#261605" stroke-width="${sw}" stroke-linecap="${cap}"/>`
              : `<circle cx="70" cy="88" r="11" fill="#F43F5E" stroke="#261605" stroke-width="${Math.max(3, sw * 0.7)}"/>`;

        const face = `<circle cx="70" cy="70" r="64" fill="url(#${uid}-face)" stroke="#261605" stroke-width="${sw}" filter="url(#${uid}-glow)"/>`;
        const features = `
          <ellipse cx="40" cy="74" rx="8" ry="5" fill="#FB7185" opacity="0.45"/>
          <ellipse cx="100" cy="74" rx="8" ry="5" fill="#FB7185" opacity="0.45"/>
          <circle cx="50" cy="56" r="7" fill="#261605"/>
          <circle cx="48" cy="53.5" r="2.2" fill="#FAF7F0"/>
          <circle cx="90" cy="56" r="7" fill="#261605"/>
          <circle cx="88" cy="53.5" r="2.2" fill="#FAF7F0"/>
          ${mouth}
        `;
        const sparks = `
          <line x1="70" y1="-12" x2="70" y2="6" stroke="#38BDF8" stroke-width="${sw}" stroke-linecap="${cap}"/>
          <line x1="138" y1="22" x2="154" y2="10" stroke="#FB7185" stroke-width="${sw}" stroke-linecap="${cap}"/>
          <line x1="2" y1="22" x2="-14" y2="10" stroke="#34D399" stroke-width="${sw}" stroke-linecap="${cap}"/>
          <line x1="138" y1="118" x2="152" y2="128" stroke="#C084FC" stroke-width="${sw}" stroke-linecap="${cap}"/>
        `;

        // Naive puts features BEFORE face (proving z-index doesn't save SVG stacking order!) and clips overflow!
        svg.innerHTML = naive
          ? `${defs}<g style="z-index:99">${features}</g>${face}${sparks}`
          : `${defs}${sparks}${face}${features}`;

        note.textContent = naive
          ? 'Gotchas: overflow:hidden clips the outer sparks & stroke, AND features rendered before the circle disappear despite z-index: 99!'
          : 'Fixed: overflow:visible reveals outer sparks + DOM order paints eyes/mouth cleanly on top of the face.';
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
    realWorldExamples: [
      {
        product: 'Duolingo',
        where: 'XP bursts & streak celebration badges',
        detail:
          'Pairs chunky display typography with `paint-order: stroke fill` and `stroke-linejoin: round` so bold sticker-style outlines never crush inner letterforms.',
        url: 'https://www.duolingo.com',
      },
      {
        product: 'YouTube & Twitch Overlays',
        where: 'Creator alerts & live captions',
        detail:
          'Browser-source overlays combine `paint-order: stroke fill` with `-webkit-text-stroke` so bold subtitles and subscriber alerts stay legible over fast-moving video.',
        url: 'https://www.twitch.tv',
      },
      {
        product: 'Mapbox & Web Cartography',
        where: 'Street & city name halos',
        detail:
          'Interactive maps paint crisp high-contrast halos strictly behind label fills so geographic text stays sharp over busy terrain and road layers.',
        url: 'https://www.mapbox.com',
      },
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
  fill: #FBBF24;
  stroke: #F43F5E;
  stroke-width: 10px;
  stroke-linejoin: round;
  /* The magic line: paint stroke UNDER fill */
  paint-order: stroke fill;
}`,
      js: `console.log('Try removing paint-order: stroke fill to see the letters get eaten!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5 w-full">
          <div class="w-full max-w-md rounded-2xl border border-white/15 bg-[#1E1A30]/75 px-4 py-3 shadow-[0_12px_28px_rgba(0,0,0,0.32)] flex items-center justify-center">
            <svg viewBox="0 0 420 130" class="w-full h-36 overflow-visible">
              <text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle"
                    font-size="68" font-weight="800" fill="#FBBF24" stroke="#F43F5E"
                    style="filter: drop-shadow(0 8px 18px rgba(244, 63, 94, 0.34)); letter-spacing: 0.01em;" data-txt>
                JUICEBOX!
              </text>
            </svg>
          </div>
          <code class="ww-stage-pill text-[#38BDF8]" data-rule></code>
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
    realWorldExamples: [
      {
        product: 'Datadog & Grafana',
        where: 'Responsive time-series SVG charts',
        detail:
          'Recalculate `viewBox` dimensions on container resize and brush-zoom interactions so dense vector telemetry plots stay sharp without re-computing every shape.',
        url: 'https://www.datadoghq.com',
      },
      {
        product: 'Excalidraw & Miro',
        where: 'Zoomable architectural vector diagrams',
        detail:
          'Panning and zooming across an infinite canvas maps directly to shifting `viewBox` `min-x`/`min-y` and scaling its width and height like a camera lens.',
        url: 'https://excalidraw.com',
      },
      {
        product: 'Mapbox & Editorial Graphics',
        where: 'Responsive choropleth & hero map embeds',
        detail:
          'Uses `preserveAspectRatio="xMidYMid meet"` for contained data maps and `xMidYMid slice` for full-bleed decorative backdrops that crop cleanly across aspect ratios.',
        url: 'https://www.mapbox.com',
      },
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
  <rect x="0" y="0" width="300" height="200" rx="12" fill="#FAF7F0" stroke="#282242" stroke-width="5"/>
  <circle cx="150" cy="96" r="52" fill="#FB7185" />
  <path d="M 24 176 L 92 114 L 146 156 L 214 90 L 276 176 Z" fill="#38BDF8" opacity="0.82"/>
</svg>`,
      css: `svg {
  width: 280px;
  height: 150px;
  border-radius: 14px;
  border: 2px dashed #FBBF24;
  background: #1E1A30;
}`,
      js: `console.log('Change preserveAspectRatio to "xMidYMid slice" or "none" to compare!');`,
    },
    mountStage(ctx) {
      const uid = `vb-${Math.random().toString(36).slice(2, 7)}`;
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <div class="ww-stage-track border-2 border-dashed border-[#FBBF24]/70 overflow-hidden flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.34)]" style="height: 185px;" data-frame>
            <svg class="w-full h-full" data-svg>
              <defs>
                <linearGradient id="${uid}-sky" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#FEF3C7"/>
                  <stop offset="55%" stop-color="#FDE68A"/>
                  <stop offset="100%" stop-color="#FECDD3"/>
                </linearGradient>
                <linearGradient id="${uid}-sun" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FB923C"/>
                  <stop offset="100%" stop-color="#F43F5E"/>
                </linearGradient>
                <linearGradient id="${uid}-hill-back" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#C084FC"/>
                  <stop offset="100%" stop-color="#6366F1"/>
                </linearGradient>
                <linearGradient id="${uid}-hill-front" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#38BDF8"/>
                  <stop offset="100%" stop-color="#0284C7"/>
                </linearGradient>
              </defs>
              <rect x="0" y="0" width="300" height="200" fill="url(#${uid}-sky)"/>
              <circle cx="150" cy="86" r="42" fill="url(#${uid}-sun)"/>
              <circle cx="246" cy="42" r="16" fill="#FBBF24" opacity="0.9"/>
              <path d="M 0 190 L 82 104 L 154 156 L 228 74 L 300 185 L 300 200 L 0 200 Z" fill="url(#${uid}-hill-back)" opacity="0.88"/>
              <path d="M 0 200 L 58 136 L 128 176 L 198 118 L 288 200 Z" fill="url(#${uid}-hill-front)"/>
              <rect x="2" y="2" width="296" height="196" fill="none" stroke="rgba(38,22,5,0.2)" stroke-width="4"/>
            </svg>
          </div>
          <code class="ww-stage-pill text-[#FBBF24]" data-readout></code>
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
    realWorldExamples: [
      {
        product: 'Stripe',
        where: 'Responsive curved & angled section dividers',
        detail:
          'Full-bleed decorative divider curves stretch edge-to-edge (`preserveAspectRatio="none"`) while keeping crisp 1.5px hairlines uniform with `vector-effect="non-scaling-stroke"`.',
        url: 'https://stripe.com',
      },
      {
        product: 'Figma',
        where: 'Vector selection outlines & CAD-style overlays',
        detail:
          'Node bounds and bezier guides maintain a constant 1px CSS thickness even when zooming deeply into an artboard or stretching frames asynchronously.',
        url: 'https://www.figma.com',
      },
      {
        product: 'Vercel & Linear Dashboards',
        where: 'Fluid sparkline metric cards',
        detail:
          'Resizable analytics sparklines stay cleanly stroked across narrow mobile tiles and wide desktop monitors without vertical peaks turning razor-thin.',
        url: 'https://linear.app',
      },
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
      stroke="#FB7185"
      stroke-width="6"
      vector-effect="non-scaling-stroke"
    />
  </svg>
</div>`,
      css: `.card { width: 140px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.18); padding: 14px; background: #282242; color: #FAF7F0; resize: horizontal; overflow: auto; }
svg { width: 100%; height: 90px; display: block; }`,
      js: `console.log('Drag the card resize handle or remove vector-effect="non-scaling-stroke"!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-md flex flex-col items-center gap-4">
          <div class="rounded-2xl border border-white/15 bg-[#282242]/90 p-5 shadow-[0_14px_30px_rgba(0,0,0,0.34)] transition-none" data-card>
            <div class="font-mono text-[11px] tracking-wider uppercase text-[#FAF7F0]/65 mb-2.5 truncate">Responsive Swoop Card</div>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none" class="w-full h-32 block overflow-visible">
              <path d="M 8 85 C 65 5, 125 95, 185 20 S 255 85, 292 18"
                    fill="none" stroke="#38BDF8" stroke-linecap="round"
                    style="filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.35));" data-path />
              <circle cx="150" cy="52" r="38" fill="none" stroke="#FBBF24"
                      style="filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.3));" data-circle />
            </svg>
          </div>
          <p class="font-mono text-xs text-[#FAF7F0]/80 m-0 text-center px-3.5 py-2 rounded-xl border border-white/15 bg-[#1E1A30]/75 max-w-md" data-note></p>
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
    realWorldExamples: [
      {
        product: 'Apple Fitness+',
        where: 'Circular Activity progress rings',
        detail:
          'Renders crisp Move, Exercise, and Stand gauges using elliptical SVG arcs with rounded caps, flipping `large-arc-flag` automatically once progress passes 180°.',
        url: 'https://www.apple.com/apple-fitness-plus/',
      },
      {
        product: 'Stripe Dashboard',
        where: 'Radial KPI gauges & donut charts',
        detail:
          'Computes proportional arc paths from live billing ratios, toggling `large-arc-flag` and `sweep-flag` so partial rings and breakdown slices connect accurately.',
        url: 'https://stripe.com',
      },
      {
        product: 'D3.js (d3.arc)',
        where: 'Production pie, donut & sunburst charts',
        detail:
          'Compiles start/end angles and inner/outer radii straight into SVG `M` + `A` commands for interactive visualizations across Observable and newsroom graphics.',
        url: 'https://d3js.org',
      },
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
        fill="none" stroke="#FB7185" stroke-width="7" stroke-linecap="round"/>
  <circle cx="70" cy="110" r="6" fill="#FBBF24" stroke="#1E1A30" stroke-width="2"/>
  <circle cx="190" cy="110" r="6" fill="#38BDF8" stroke="#1E1A30" stroke-width="2"/>
</svg>`,
      css: `svg { border-radius: 16px; border: 1px solid rgba(255,255,255,0.16); background: #1E1A30; box-shadow: 0 10px 24px rgba(0,0,0,0.3); }`,
      js: `console.log('Flip the two 0/1 flags in "A 70 50 0 [large] [sweep] 190 110"!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <svg viewBox="0 0 320 220" class="w-full max-w-sm h-56 rounded-2xl border border-white/15 bg-[#1E1A30]/85 shadow-[inset_0_2px_10px_rgba(0,0,0,0.35),0_10px_24px_rgba(0,0,0,0.3)]">
            <line x1="95" y1="115" x2="225" y2="115" stroke="rgba(250,247,240,0.1)" stroke-width="1.5" stroke-dasharray="3 4"/>
            <path data-ghost-00 fill="none" stroke="rgba(192,132,252,0.26)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-ghost-01 fill="none" stroke="rgba(192,132,252,0.26)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-ghost-10 fill="none" stroke="rgba(192,132,252,0.26)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-ghost-11 fill="none" stroke="rgba(192,132,252,0.26)" stroke-width="2" stroke-dasharray="5 5"/>
            <path data-active fill="none" stroke="#FB7185" stroke-width="7" stroke-linecap="round"
                  style="filter: drop-shadow(0 0 10px rgba(251, 113, 133, 0.55));"/>
            <circle cx="95" cy="115" r="12" fill="rgba(251,191,36,0.18)"/>
            <circle cx="95" cy="115" r="7" fill="#FBBF24" stroke="#1E1A30" stroke-width="2.5"/>
            <circle cx="225" cy="115" r="12" fill="rgba(56,189,248,0.18)"/>
            <circle cx="225" cy="115" r="7" fill="#38BDF8" stroke="#1E1A30" stroke-width="2.5"/>
            <text x="80" y="140" fill="#FBBF24" font-size="11" font-weight="600" font-family="monospace">Start</text>
            <text x="212" y="140" fill="#38BDF8" font-size="11" font-weight="600" font-family="monospace">End</text>
          </svg>
          <code class="ww-stage-pill text-[#FBBF24]" data-d></code>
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
    realWorldExamples: [
      {
        product: 'Spotify & Apple Music',
        where: 'Play/Pause & transport control morphs',
        detail:
          'Smoothly springs SVG icon paths and transforms between playback states so tapping feels physical instead of abruptly swapping static icons.',
        url: 'https://open.spotify.com',
      },
      {
        product: 'Motion (Framer Motion)',
        where: 'Hamburger-to-close nav & animated UI icons',
        detail:
          'Drives interruptible spring choreography on SVG lines, checkmarks, and brand marks across Linear, Vercel, and modern React apps.',
        url: 'https://motion.dev',
      },
      {
        product: 'iOS Camera & Voice Memos',
        where: 'Record circle ↔ Stop square shutter button',
        detail:
          'Morphs a coral circle smoothly into a rounded square via spring-scaled `rx` and `scale` transitions for unmistakable recording feedback.',
        url: 'https://www.apple.com/ios/',
      },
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
    <line id="top" x1="5" y1="9" x2="27" y2="9" stroke="#072236" stroke-width="3.5" stroke-linecap="round"/>
    <line id="mid" x1="5" y1="16" x2="27" y2="16" stroke="#072236" stroke-width="3.5" stroke-linecap="round"/>
    <line id="bot" x1="5" y1="23" x2="27" y2="23" stroke="#072236" stroke-width="3.5" stroke-linecap="round"/>
  </svg>
</button>`,
      css: `#menu-btn { padding: 12px; border-radius: 14px; border: 0; background: #38BDF8; cursor: pointer; }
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
          fill="#FB7185"
        />
      </svg>
    </button>
  );
}`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="grid grid-cols-3 gap-4 sm:gap-5 w-full max-w-lg">
          <button type="button" class="rounded-2xl p-4 flex flex-col items-center gap-3 cursor-pointer border border-white/20 shadow-[0_12px_26px_rgba(0,0,0,0.34)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
                  style="background: linear-gradient(145deg, #FDE68A, #FBBF24); color: #261605;" data-burger>
            <svg viewBox="0 0 40 40" class="w-16 h-16">
              <line data-b1 x1="7" y1="11" x2="33" y2="11" stroke="#261605" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center;"/>
              <line data-b2 x1="7" y1="20" x2="33" y2="20" stroke="#261605" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center;"/>
              <line data-b3 x1="7" y1="29" x2="33" y2="29" stroke="#261605" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center;"/>
            </svg>
            <span class="font-mono text-xs font-bold tracking-tight">MENU ↔ X</span>
          </button>

          <button type="button" class="rounded-2xl p-4 flex flex-col items-center gap-3 cursor-pointer border border-white/20 shadow-[0_12px_26px_rgba(0,0,0,0.34)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
                  style="background: linear-gradient(145deg, #7DD3FC, #38BDF8); color: #072236;" data-playstop>
            <svg viewBox="0 0 40 40" class="w-16 h-16">
              <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(7,34,54,0.22)" stroke-width="2.5"/>
              <rect data-ps-shape x="10" y="10" width="20" height="20" rx="10" fill="#F43F5E" stroke="#FAF7F0" stroke-width="2"
                    style="transform-box:fill-box;transform-origin:center; filter: drop-shadow(0 4px 8px rgba(244,63,94,0.35));"/>
            </svg>
            <span class="font-mono text-xs font-bold tracking-tight" data-ps-label>REC ↔ STOP</span>
          </button>

          <button type="button" class="rounded-2xl p-4 flex flex-col items-center gap-3 cursor-pointer border border-white/20 shadow-[0_12px_26px_rgba(0,0,0,0.34)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.97]"
                  style="background: linear-gradient(145deg, #6EE7B7, #34D399); color: #06261A;" data-blink>
            <svg viewBox="0 0 48 48" class="w-16 h-16">
              <circle cx="24" cy="24" r="20" fill="#FBBF24" stroke="#261605" stroke-width="2.5"/>
              <ellipse cx="14" cy="27" rx="3.2" ry="2" fill="#FB7185" opacity="0.5"/>
              <ellipse cx="34" cy="27" rx="3.2" ry="2" fill="#FB7185" opacity="0.5"/>
              <ellipse data-eye-l cx="17" cy="20" rx="3.2" ry="4.5" fill="#261605" style="transform-box:fill-box;transform-origin:center;"/>
              <ellipse data-eye-r cx="31" cy="20" rx="3.2" ry="4.5" fill="#261605" style="transform-box:fill-box;transform-origin:center;"/>
              <path d="M 16 30 Q 24 36 32 30" fill="none" stroke="#261605" stroke-width="3" stroke-linecap="round"/>
            </svg>
            <span class="font-mono text-xs font-bold tracking-tight">BLINK!</span>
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
