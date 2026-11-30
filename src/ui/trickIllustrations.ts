import { html, type TemplateResult } from 'lit-html';
import { unsafeSVG } from 'lit-html/directives/unsafe-svg.js';
import { renderRichText } from './richText';

interface IllustrationSpec {
  ariaLabel: string;
  svgBody: string;
}

const MONO = "font-family='JetBrains Mono, ui-monospace, monospace'";
const SANS = "font-family='Plus Jakarta Sans, system-ui, sans-serif'";

const ILLUSTRATIONS: Record<string, IllustrationSpec> = {
  // 01. Particle Cleanup
  'particle-lifecycle': {
    ariaLabel: 'Graph comparing unbounded DOM memory growth without cleanup against a flat bounded sawtooth when removing nodes on animationend',
    svgBody: `
      <defs>
        <marker id="ill-01-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399"/>
        </marker>
      </defs>
      <!-- Left: Leaky staircase -->
      <rect x="20" y="20" width="245" height="180" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="34" y="40" ${SANS} font-size="11" font-weight="700" fill="#FB7185">WITHOUT CLEANUP (LEAKY)</text>
      <line x1="42" y1="172" x2="246" y2="172" stroke="rgba(250,246,238,0.25)"/>
      <line x1="42" y1="58" x2="42" y2="172" stroke="rgba(250,246,238,0.25)"/>
      <text x="48" y="68" ${MONO} font-size="9.5" fill="#A1A1AA">DOM Nodes</text>
      <text x="206" y="186" ${MONO} font-size="9.5" fill="#A1A1AA">Clicks →</text>
      <path d="M 42 168 L 76 168 L 76 146 L 116 146 L 116 122 L 156 122 L 156 98 L 196 98 L 196 72 L 238 72"
            fill="none" stroke="#FB7185" stroke-width="2.8" stroke-linejoin="round"/>
      <text x="148" y="88" ${MONO} font-size="10" fill="#FDA4AF">∞ dead nodes!</text>

      <!-- Right: Bounded sawtooth -->
      <rect x="295" y="20" width="245" height="180" rx="12" fill="#141418" stroke="rgba(52,211,153,0.38)"/>
      <text x="309" y="40" ${SANS} font-size="11" font-weight="700" fill="#34D399">AUTO-CLEANED (BOUNDED)</text>
      <line x1="317" y1="172" x2="522" y2="172" stroke="rgba(250,246,238,0.25)"/>
      <line x1="317" y1="58" x2="317" y2="172" stroke="rgba(250,246,238,0.25)"/>
      <text x="323" y="68" ${MONO} font-size="9.5" fill="#A1A1AA">DOM Nodes</text>
      <path d="M 317 170 L 340 120 L 372 170 L 395 120 L 427 170 L 450 120 L 482 170 L 516 170"
            fill="none" stroke="#34D399" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="330" y="76" width="186" height="24" rx="6" fill="rgba(52,211,153,0.14)" stroke="rgba(52,211,153,0.4)"/>
      <text x="423" y="92" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">animationend → .remove()</text>
      <text x="423" y="187" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">returns to 0 every burst</text>
    `,
  },

  // 02. Containment Strategies
  'containment-strategies': {
    ariaLabel: 'Comparison showing a particle at left 100% top 100% overflowing a container versus centered anchor and inset clamping',
    svgBody: `
      <!-- Left: Top-left anchor overflow -->
      <text x="140" y="28" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#FB7185">TOP-LEFT ANCHOR (OVERFLOWS)</text>
      <rect x="44" y="46" width="160" height="114" rx="8" fill="#141418" stroke="#A1A1AA" stroke-width="1.5" stroke-dasharray="5 4"/>
      <rect x="204" y="160" width="28" height="28" rx="14" fill="rgba(251,113,133,0.32)" stroke="#FB7185" stroke-width="2.2"/>
      <circle cx="204" cy="160" r="3.5" fill="#FBBF24"/>
      <text x="122" y="106" text-anchor="middle" ${MONO} font-size="10" fill="#A1A1AA">container 0%..100%</text>
      <text x="184" y="148" text-anchor="end" ${MONO} font-size="9.5" fill="#FBBF24">(100%, 100%)</text>
      <text x="140" y="205" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Particle spills outside right/bottom</text>

      <!-- Divider -->
      <line x1="280" y1="22" x2="280" y2="200" stroke="rgba(250,246,238,0.12)" stroke-dasharray="3 4"/>

      <!-- Right: Inset safe zone + centered anchor -->
      <text x="420" y="28" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#34D399">INSET SAFE BOX + CENTER ANCHOR</text>
      <rect x="332" y="46" width="176" height="122" rx="8" fill="#141418" stroke="#A1A1AA" stroke-width="1.5"/>
      <rect x="348" y="62" width="144" height="90" rx="4" fill="rgba(52,211,153,0.1)" stroke="#34D399" stroke-width="1.4" stroke-dasharray="4 3"/>
      <circle cx="492" cy="152" r="14" fill="rgba(56,189,248,0.28)" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="492" cy="152" r="3" fill="#FBBF24"/>
      <circle cx="348" cy="62" r="14" fill="rgba(56,189,248,0.28)" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="348" cy="62" r="3" fill="#FBBF24"/>
      <text x="420" y="104" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">safe inset: [r, 100% − r]</text>
      <text x="420" y="120" text-anchor="middle" ${MONO} font-size="9" fill="#FAF6EE">translate(-50%, -50%)</text>
      <text x="420" y="205" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Zero edge clipping at any corner</text>
    `,
  },

  // 03. Partial Keyframes
  'partial-keyframes': {
    ariaLabel: 'Timeline showing full from-to keyframes snapping backward from 40% to 0% versus partial keyframes interpolating smoothly from 40% to 100%',
    svgBody: `
      <!-- Top lane: Full keyframe jump -->
      <rect x="22" y="18" width="516" height="86" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="38" y="38" ${SANS} font-size="11" font-weight="700" fill="#FB7185">FULL KEYFRAME: from { 0% } to { 100% }</text>
      <line x1="60" y1="74" x2="500" y2="74" stroke="rgba(250,246,238,0.2)" stroke-width="2"/>
      <circle cx="210" cy="74" r="6" fill="#FBBF24"/>
      <text x="210" y="59" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">Current: 40%</text>
      <path d="M 204 74 C 160 96, 110 96, 72 78" fill="none" stroke="#FB7185" stroke-width="2.2" stroke-dasharray="4 3"/>
      <circle cx="68" cy="74" r="5" fill="#FB7185"/>
      <text x="136" y="96" text-anchor="middle" ${MONO} font-size="9" fill="#FDA4AF">snaps back to 0%!</text>
      <path d="M 76 74 L 492 74" stroke="#FB7185" stroke-width="2.5"/>
      <circle cx="496" cy="74" r="5" fill="#FAF6EE"/>

      <!-- Bottom lane: Partial keyframe smooth splice -->
      <rect x="22" y="116" width="516" height="86" rx="12" fill="#141418" stroke="rgba(52,211,153,0.38)"/>
      <text x="38" y="136" ${SANS} font-size="11" font-weight="700" fill="#34D399">PARTIAL KEYFRAME: to { 100% }  (omit "from")</text>
      <line x1="60" y1="172" x2="500" y2="172" stroke="rgba(250,246,238,0.2)" stroke-width="2"/>
      <circle cx="210" cy="172" r="6" fill="#FBBF24"/>
      <text x="210" y="157" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">Current: 40%</text>
      <line x1="216" y1="172" x2="490" y2="172" stroke="#34D399" stroke-width="3.5"/>
      <circle cx="496" cy="172" r="6" fill="#34D399"/>
      <text x="354" y="162" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Smooth splice: 40% ────▶ 100%</text>
      <text x="354" y="191" text-anchor="middle" ${MONO} font-size="9" fill="#A1A1AA">Browser auto-synthesizes 0% from computed style</text>
    `,
  },

  // 04. Transform vs Layout
  'transform-vs-layout': {
    ariaLabel: 'Browser rendering pipeline comparing left/top triggering Layout, Paint, and Composite on CPU versus transform jumping straight to GPU Composite',
    svgBody: `
      <!-- Row 1: Layout properties -->
      <text x="26" y="34" ${SANS} font-size="11" font-weight="700" fill="#FB7185">top / left / width  (CPU MAIN THREAD · WHOLE-PIXEL SNAPPING)</text>
      <rect x="26" y="46" width="112" height="44" rx="10" fill="rgba(251,113,133,0.2)" stroke="#FB7185" stroke-width="1.8"/>
      <text x="82" y="72" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#FAF6EE">1. Layout</text>
      <text x="155" y="72" text-anchor="middle" ${MONO} font-size="14" fill="#FB7185">→</text>
      <rect x="172" y="46" width="112" height="44" rx="10" fill="rgba(251,191,36,0.18)" stroke="#FBBF24" stroke-width="1.8"/>
      <text x="228" y="72" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#FAF6EE">2. Paint</text>
      <text x="301" y="72" text-anchor="middle" ${MONO} font-size="14" fill="#FBBF24">→</text>
      <rect x="318" y="46" width="118" height="44" rx="10" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" stroke-width="1.8"/>
      <text x="377" y="72" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#FAF6EE">3. Composite</text>
      <text x="492" y="65" text-anchor="middle" ${MONO} font-size="10" fill="#FDA4AF">Reflow</text>
      <text x="492" y="80" text-anchor="middle" ${MONO} font-size="10" fill="#FDA4AF">every frame!</text>

      <line x1="26" y1="112" x2="534" y2="112" stroke="rgba(250,246,238,0.12)"/>

      <!-- Row 2: Transform -->
      <text x="26" y="138" ${SANS} font-size="11" font-weight="700" fill="#34D399">transform / opacity  (GPU COMPOSITOR · SUB-PIXEL SMOOTH)</text>
      <rect x="26" y="150" width="112" height="44" rx="10" fill="rgba(250,246,238,0.04)" stroke="rgba(250,246,238,0.18)" stroke-dasharray="4 3"/>
      <text x="82" y="176" text-anchor="middle" ${MONO} font-size="10.5" fill="#A1A1AA">skipped</text>
      <rect x="172" y="150" width="112" height="44" rx="10" fill="rgba(250,246,238,0.04)" stroke="rgba(250,246,238,0.18)" stroke-dasharray="4 3"/>
      <text x="228" y="176" text-anchor="middle" ${MONO} font-size="10.5" fill="#A1A1AA">skipped</text>
      <path d="M 82 148 Q 228 122 365 148" fill="none" stroke="#34D399" stroke-width="2.2"/>
      <rect x="318" y="150" width="118" height="44" rx="10" fill="rgba(52,211,153,0.22)" stroke="#34D399" stroke-width="2.2"/>
      <text x="377" y="176" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#6EE7B7">GPU Composite</text>
      <text x="492" y="169" text-anchor="middle" ${MONO} font-size="10" fill="#6EE7B7">120fps</text>
      <text x="492" y="184" text-anchor="middle" ${MONO} font-size="10" fill="#6EE7B7">12.37px OK</text>
    `,
  },

  // 05. Timing & Bézier Curves
  'timing-bezier-curves': {
    ariaLabel: 'Cubic Bezier timing graph showing control handles P1 and P2 bending the curve into the overshoot zone above y = 1',
    svgBody: `
      <!-- Overshoot band -->
      <rect x="64" y="18" width="220" height="42" rx="6" fill="rgba(251,191,36,0.12)" stroke="rgba(251,191,36,0.35)" stroke-dasharray="4 3"/>
      <text x="174" y="34" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">OVERSHOOT ZONE (y &gt; 1.0)</text>

      <!-- Unit square -->
      <rect x="64" y="60" width="220" height="130" fill="#141418" stroke="rgba(250,246,238,0.28)"/>
      <line x1="64" y1="190" x2="284" y2="60" stroke="rgba(250,246,238,0.18)" stroke-dasharray="4 4"/>
      <!-- Handles -->
      <line x1="64" y1="190" x2="138" y2="26" stroke="#FB7185" stroke-width="1.6"/>
      <line x1="284" y1="60" x2="204" y2="60" stroke="#38BDF8" stroke-width="1.6"/>
      <!-- Curve -->
      <path d="M 64 190 C 138 26, 204 60, 284 60" fill="none" stroke="#34D399" stroke-width="3.2"/>
      <circle cx="138" cy="26" r="5.5" fill="#FB7185"/>
      <circle cx="204" cy="60" r="5.5" fill="#38BDF8"/>
      <circle cx="64" cy="190" r="4" fill="#FAF6EE"/>
      <circle cx="284" cy="60" r="4" fill="#FAF6EE"/>
      <text x="148" y="29" ${MONO} font-size="10" fill="#FDA4AF">P1(0.34, 1.56)</text>
      <text x="206" y="77" text-anchor="middle" ${MONO} font-size="10" fill="#7DD3FC">P2(0.64, 1)</text>
      <text x="54" y="194" text-anchor="end" ${MONO} font-size="9.5" fill="#A1A1AA">0</text>
      <text x="54" y="64" text-anchor="end" ${MONO} font-size="9.5" fill="#A1A1AA">1</text>
      <text x="174" y="208" text-anchor="middle" ${MONO} font-size="9.5" fill="#A1A1AA">Time (t: 0 → 1)</text>

      <!-- Slope legend -->
      <rect x="314" y="26" width="224" height="166" rx="12" fill="#141418" stroke="rgba(250,246,238,0.15)"/>
      <text x="330" y="50" ${SANS} font-size="11.5" font-weight="700" fill="#FAF6EE">Slope = Velocity</text>
      <text x="330" y="76" ${MONO} font-size="10.5" fill="#34D399">Steep slope</text>
      <text x="330" y="92" ${SANS} font-size="10.5" fill="#A1A1AA">Fast burst of speed</text>
      <text x="330" y="118" ${MONO} font-size="10.5" fill="#38BDF8">Flat slope</text>
      <text x="330" y="134" ${SANS} font-size="10.5" fill="#A1A1AA">Gentle deceleration / rest</text>
      <text x="330" y="160" ${MONO} font-size="10.5" fill="#FBBF24">y &gt; 1 or y &lt; 0</text>
      <text x="330" y="176" ${SANS} font-size="10.5" fill="#A1A1AA">Playful overshoot or wind-up</text>
    `,
  },

  // 06. Dynamic CSS-Var Keyframes
  'dynamic-keyframes': {
    ariaLabel: 'Diagram showing one shared CSS keyframes rule fanning out to three particle nodes with unique CSS custom properties',
    svgBody: `
      <rect x="20" y="48" width="206" height="124" rx="12" fill="#141418" stroke="#38BDF8" stroke-width="1.8"/>
      <text x="34" y="70" ${MONO} font-size="10.5" font-weight="700" fill="#38BDF8">@keyframes fly {</text>
      <text x="44" y="90" ${MONO} font-size="10" fill="#FAF6EE">to { transform:</text>
      <text x="52" y="108" ${MONO} font-size="10" fill="#FBBF24">translate(var(--x),</text>
      <text x="108" y="124" ${MONO} font-size="10" fill="#FBBF24">var(--y))</text>
      <text x="52" y="142" ${MONO} font-size="10" fill="#34D399">rotate(var(--rot));</text>
      <text x="34" y="160" ${MONO} font-size="10.5" font-weight="700" fill="#38BDF8">}</text>

      <!-- Fan-out lines -->
      <path d="M 226 110 C 264 110, 264 46, 304 46" fill="none" stroke="#FB7185" stroke-width="2"/>
      <path d="M 226 110 L 304 110" fill="none" stroke="#FBBF24" stroke-width="2"/>
      <path d="M 226 110 C 264 110, 264 174, 304 174" fill="none" stroke="#34D399" stroke-width="2"/>

      <!-- 3 unique nodes -->
      <rect x="308" y="22" width="232" height="46" rx="10" fill="#141418" stroke="rgba(251,113,133,0.45)"/>
      <circle cx="326" cy="45" r="7" fill="#FB7185"/>
      <text x="342" y="42" ${MONO} font-size="10" fill="#FAF6EE">Node #1</text>
      <text x="342" y="57" ${MONO} font-size="9.5" fill="#FDA4AF">--x: -64px; --y: -82px; --rot: 140deg</text>

      <rect x="308" y="87" width="232" height="46" rx="10" fill="#141418" stroke="rgba(251,191,36,0.45)"/>
      <circle cx="326" cy="110" r="7" fill="#FBBF24"/>
      <text x="342" y="107" ${MONO} font-size="10" fill="#FAF6EE">Node #2</text>
      <text x="342" y="122" ${MONO} font-size="9.5" fill="#FDE68A">--x: 18px;  --y: -96px; --rot: -45deg</text>

      <rect x="308" y="152" width="232" height="46" rx="10" fill="#141418" stroke="rgba(52,211,153,0.45)"/>
      <circle cx="326" cy="175" r="7" fill="#34D399"/>
      <text x="342" y="172" ${MONO} font-size="10" fill="#FAF6EE">Node #3</text>
      <text x="342" y="187" ${MONO} font-size="9.5" fill="#6EE7B7">--x: 92px;  --y: -34px; --rot: 220deg</text>
    `,
  },

  // 07. Polar Coordinates
  'polar-coordinates': {
    ariaLabel: 'Comparison between boxy Cartesian random scatter and circular polar coordinates with right-triangle cosine and sine projections',
    svgBody: `
      <!-- Left: Boxy Cartesian -->
      <text x="128" y="28" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#FB7185">RANDOM (x, y) → SQUARE</text>
      <rect x="58" y="44" width="140" height="140" rx="4" fill="#141418" stroke="rgba(251,113,133,0.45)" stroke-dasharray="4 3"/>
      <circle cx="128" cy="114" r="70" fill="none" stroke="rgba(250,246,238,0.14)"/>
      <line x1="128" y1="114" x2="195" y2="48" stroke="#FB7185" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="195" cy="48" r="5" fill="#FB7185"/>
      <circle cx="64" cy="52" r="4" fill="#FB7185" opacity="0.7"/>
      <circle cx="190" cy="178" r="4" fill="#FB7185" opacity="0.7"/>
      <circle cx="70" cy="174" r="4" fill="#FB7185" opacity="0.7"/>
      <circle cx="128" cy="114" r="3.5" fill="#FAF6EE"/>
      <text x="128" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Corners overshoot by √2 (1.41×)</text>

      <!-- Right: Polar unit circle + right triangle -->
      <text x="412" y="28" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#34D399">POLAR (θ, r) → NATURAL CIRCLE</text>
      <circle cx="372" cy="116" r="66" fill="#141418" stroke="#34D399" stroke-width="1.8"/>
      <line x1="298" y1="116" x2="446" y2="116" stroke="rgba(250,246,238,0.2)"/>
      <line x1="372" y1="42" x2="372" y2="190" stroke="rgba(250,246,238,0.2)"/>
      <!-- Right triangle for angle -40 deg -->
      <line x1="372" y1="116" x2="423" y2="74" stroke="#FBBF24" stroke-width="2.6"/>
      <line x1="372" y1="116" x2="423" y2="116" stroke="#38BDF8" stroke-width="2.4"/>
      <line x1="423" y1="116" x2="423" y2="74" stroke="#FB7185" stroke-width="2.4"/>
      <path d="M 395 116 A 23 23 0 0 0 390 101" fill="none" stroke="#FBBF24" stroke-width="1.6"/>
      <circle cx="423" cy="74" r="5.5" fill="#FBBF24"/>
      <text x="399" y="111" ${MONO} font-size="10" fill="#FBBF24">θ</text>
      <text x="392" y="88" ${MONO} font-size="10.5" font-weight="700" fill="#FBBF24">r</text>
      <text x="397" y="131" text-anchor="middle" ${MONO} font-size="9.5" fill="#38BDF8">x = cos(θ)·r</text>
      <line x1="426" y1="95" x2="446" y2="95" stroke="rgba(251,113,133,0.6)" stroke-dasharray="2 2"/>
      <text x="450" y="98" ${MONO} font-size="9.5" fill="#FDA4AF">y = sin(θ)·r</text>
      <text x="412" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Equal radial energy in every direction</text>
    `,
  },

  // 08. Even Spread & normalize()
  'distribution-normalize': {
    ariaLabel: 'Two rings comparing clumped pure random angles against evenly stratified normalize wedges with small jitter',
    svgBody: `
      <!-- Left: Random clumping -->
      <text x="140" y="28" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#FB7185">PURE Math.random() (CLUMPS)</text>
      <circle cx="140" cy="116" r="68" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <circle cx="140" cy="116" r="3.5" fill="#FAF6EE"/>
      <!-- Clumped dots in upper right and bottom -->
      <circle cx="188" cy="68" r="5.5" fill="#FB7185"/>
      <circle cx="198" cy="80" r="5.5" fill="#FB7185"/>
      <circle cx="176" cy="58" r="5.5" fill="#FB7185"/>
      <circle cx="204" cy="96" r="5.5" fill="#FB7185"/>
      <circle cx="194" cy="72" r="5.5" fill="#FB7185"/>
      <circle cx="122" cy="181" r="5.5" fill="#FB7185"/>
      <circle cx="136" cy="184" r="5.5" fill="#FB7185"/>
      <circle cx="104" cy="174" r="5.5" fill="#FB7185"/>
      <text x="95" y="96" text-anchor="middle" ${MONO} font-size="9.5" fill="#A1A1AA">bald gap!</text>
      <text x="140" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Random angles cluster unevenly</text>

      <!-- Right: Stratified normalize wedges -->
      <text x="415" y="28" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#34D399">normalize(i, 0, N, 0, 360) ± JITTER</text>
      <circle cx="415" cy="116" r="68" fill="#141418" stroke="rgba(52,211,153,0.45)"/>
      <!-- 8 equal wedge dividers -->
      <g stroke="rgba(56,189,248,0.28)" stroke-dasharray="3 3">
        <line x1="415" y1="48" x2="415" y2="184"/>
        <line x1="347" y1="116" x2="483" y2="116"/>
        <line x1="367" y1="68" x2="463" y2="164"/>
        <line x1="463" y1="68" x2="367" y2="164"/>
      </g>
      <circle cx="415" cy="116" r="3.5" fill="#FAF6EE"/>
      <!-- 1 dot per slice with natural jitter -->
      <circle cx="445" cy="56" r="5.5" fill="#34D399"/>
      <circle cx="479" cy="94" r="5.5" fill="#38BDF8"/>
      <circle cx="476" cy="144" r="5.5" fill="#FBBF24"/>
      <circle cx="436" cy="180" r="5.5" fill="#A78BFA"/>
      <circle cx="384" cy="178" r="5.5" fill="#34D399"/>
      <circle cx="352" cy="138" r="5.5" fill="#38BDF8"/>
      <circle cx="354" cy="86" r="5.5" fill="#FBBF24"/>
      <circle cx="390" cy="54" r="5.5" fill="#A78BFA"/>
      <text x="415" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">1 particle per slice + subtle organic wobble</text>
    `,
  },

  // 09. Motion Accessibility
  'motion-accessibility': {
    ariaLabel: 'Diagram comparing opt-out reduced motion overrides against opt-in no-preference progressive motion layering',
    svgBody: `
      <!-- Left: Opt-out -->
      <rect x="20" y="22" width="242" height="176" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="34" y="44" ${SANS} font-size="11" font-weight="700" fill="#FB7185">FRAGILE: OPT-OUT</text>
      <rect x="34" y="58" width="214" height="44" rx="8" fill="rgba(251,113,133,0.14)" stroke="rgba(251,113,133,0.4)"/>
      <text x="44" y="76" ${MONO} font-size="9.5" fill="#FAF6EE">.card { animation: spin; }</text>
      <text x="44" y="92" ${MONO} font-size="9" fill="#FDA4AF">Global motion by default</text>
      <text x="141" y="118" text-anchor="middle" ${MONO} font-size="10" fill="#A1A1AA">↓ try to undo everywhere</text>
      <rect x="34" y="128" width="214" height="54" rx="8" fill="rgba(250,246,238,0.04)" stroke="rgba(251,113,133,0.3)" stroke-dasharray="4 3"/>
      <text x="44" y="147" ${MONO} font-size="9" fill="#FDA4AF">@media (prefers-reduced-motion: reduce)</text>
      <text x="44" y="164" ${MONO} font-size="9" fill="#A1A1AA">Easy to forget 1 keyframe → leaky!</text>

      <!-- Right: Opt-in -->
      <rect x="298" y="22" width="242" height="176" rx="12" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <text x="312" y="44" ${SANS} font-size="11" font-weight="700" fill="#34D399">RESILIENT: OPT-IN</text>
      <rect x="312" y="58" width="214" height="44" rx="8" fill="rgba(56,189,248,0.14)" stroke="rgba(56,189,248,0.45)"/>
      <text x="322" y="76" ${MONO} font-size="9.5" fill="#FAF6EE">Base: opacity / color feedback</text>
      <text x="322" y="92" ${MONO} font-size="9" fill="#7DD3FC">Safe &amp; clear for everyone</text>
      <text x="419" y="118" text-anchor="middle" ${MONO} font-size="10" fill="#34D399">+ enhance when allowed</text>
      <rect x="312" y="128" width="214" height="54" rx="8" fill="rgba(52,211,153,0.14)" stroke="#34D399"/>
      <text x="322" y="147" ${MONO} font-size="9" fill="#6EE7B7">@media (prefers-reduced-motion:</text>
      <text x="322" y="161" ${MONO} font-size="9" fill="#6EE7B7">        no-preference)</text>
      <text x="322" y="175" ${MONO} font-size="9" fill="#FAF6EE">  transform: translateY(-6px);</text>
    `,
  },

  // 10. Juice & Accessories
  'juice-accessories': {
    ariaLabel: 'Gantt timeline from 0ms to 650ms showing 4 staggered overlapping animation layers: Press, Heart Swell, Popping Ring, and Radial Sparks',
    svgBody: `
      <text x="24" y="26" ${SANS} font-size="11" font-weight="700" fill="#FAF6EE">MICRO-TIMELINE CHOREOGRAPHY (0ms → 650ms)</text>
      <!-- Time ruler -->
      <line x1="146" y1="42" x2="532" y2="42" stroke="rgba(250,246,238,0.22)"/>
      <g ${MONO} font-size="9" fill="#A1A1AA" text-anchor="middle">
        <text x="146" y="38">0ms</text>
        <text x="242" y="38">160ms</text>
        <text x="339" y="38">320ms</text>
        <text x="435" y="38">480ms</text>
        <text x="526" y="38">650ms</text>
      </g>
      <g stroke="rgba(250,246,238,0.08)">
        <line x1="146" y1="46" x2="146" y2="196"/>
        <line x1="242" y1="46" x2="242" y2="196"/>
        <line x1="339" y1="46" x2="339" y2="196"/>
        <line x1="435" y1="46" x2="435" y2="196"/>
        <line x1="526" y1="46" x2="526" y2="196"/>
      </g>

      <!-- Track 1 -->
      <text x="24" y="72" ${MONO} font-size="10" fill="#FAF6EE">1. Press Dip</text>
      <rect x="146" y="56" width="76" height="24" rx="6" fill="#A78BFA"/>
      <text x="184" y="72" text-anchor="middle" ${MONO} font-size="9" font-weight="700" fill="#09090B">0–120ms</text>

      <!-- Track 2 -->
      <text x="24" y="109" ${MONO} font-size="10" fill="#FDA4AF">2. Heart Swell</text>
      <rect x="172" y="93" width="218" height="24" rx="6" fill="#FB7185"/>
      <text x="281" y="109" text-anchor="middle" ${MONO} font-size="9" font-weight="700" fill="#09090B">40–420ms (squash → pop)</text>

      <!-- Track 3 -->
      <text x="24" y="146" ${MONO} font-size="10" fill="#FDE68A">3. Pop Ring</text>
      <rect x="190" y="130" width="234" height="24" rx="6" fill="#FBBF24"/>
      <text x="307" y="146" text-anchor="middle" ${MONO} font-size="9" font-weight="700" fill="#09090B">60–460ms (border 8px → 1px)</text>

      <!-- Track 4 -->
      <text x="24" y="183" ${MONO} font-size="10" fill="#7DD3FC">4. Sparks</text>
      <rect x="208" y="167" width="318" height="24" rx="6" fill="#38BDF8"/>
      <text x="367" y="183" text-anchor="middle" ${MONO} font-size="9" font-weight="700" fill="#09090B">80–650ms (polar drift + fade)</text>
    `,
  },

  // 11. Color Shifting & HSL
  'color-shifting': {
    ariaLabel: 'Comparison between muddy RGB linear interpolation through gray and vivid HSL circumferential hue rotation',
    svgBody: `
      <defs>
        <linearGradient id="ill-11-rgb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FB7185"/>
          <stop offset="50%" stop-color="#8B8E8A"/>
          <stop offset="100%" stop-color="#34D399"/>
        </linearGradient>
        <linearGradient id="ill-11-hsl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FB7185"/>
          <stop offset="33%" stop-color="#FBBF24"/>
          <stop offset="66%" stop-color="#34D399"/>
          <stop offset="100%" stop-color="#38BDF8"/>
        </linearGradient>
      </defs>
      <!-- Left: RGB shortcut through muddy gray -->
      <rect x="20" y="20" width="246" height="180" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="34" y="42" ${SANS} font-size="11" font-weight="700" fill="#FB7185">RGB INTERPOLATION (MUDDY)</text>
      <rect x="36" y="58" width="214" height="28" rx="8" fill="url(#ill-11-rgb)"/>
      <text x="143" y="103" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">↑ Gray dead zone in midpoint</text>
      <circle cx="143" cy="148" r="34" fill="rgba(139,142,138,0.22)" stroke="rgba(250,246,238,0.2)"/>
      <line x1="112" y1="148" x2="174" y2="148" stroke="#FAF6EE" stroke-width="2" stroke-dasharray="3 2"/>
      <circle cx="112" cy="148" r="6" fill="#FB7185"/>
      <circle cx="143" cy="148" r="5" fill="#8B8E8A"/>
      <circle cx="174" cy="148" r="6" fill="#34D399"/>

      <!-- Right: HSL circumference -->
      <rect x="294" y="20" width="246" height="180" rx="12" fill="#141418" stroke="rgba(52,211,153,0.4)"/>
      <text x="308" y="42" ${SANS} font-size="11" font-weight="700" fill="#34D399">HSL / hue-rotate() (VIVID)</text>
      <rect x="310" y="58" width="214" height="28" rx="8" fill="url(#ill-11-hsl)"/>
      <text x="417" y="103" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Fixed S: 90%, L: 62% · Spin H°</text>
      <circle cx="417" cy="148" r="34" fill="none" stroke="rgba(250,246,238,0.18)" stroke-width="2"/>
      <path d="M 383 148 A 34 34 0 0 1 451 148" fill="none" stroke="#FBBF24" stroke-width="3.5"/>
      <circle cx="383" cy="148" r="6" fill="#FB7185"/>
      <circle cx="417" cy="114" r="6" fill="#FBBF24"/>
      <circle cx="451" cy="148" r="6" fill="#34D399"/>
      <text x="417" y="156" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">+120° arc</text>
    `,
  },

  // 12. Ultimate Like Button
  'ultimate-like-button': {
    ariaLabel: 'Architecture diagram showing one Chaos scalar input branching through normalize functions to drive count, radius, hue shift, and audio pitch',
    svgBody: `
      <!-- Single master knob -->
      <rect x="22" y="68" width="136" height="84" rx="14" fill="rgba(251,113,133,0.2)" stroke="#FB7185" stroke-width="2"/>
      <text x="90" y="98" text-anchor="middle" ${SANS} font-size="12" font-weight="700" fill="#FAF6EE">Master Input</text>
      <text x="90" y="118" text-anchor="middle" ${MONO} font-size="11" fill="#FBBF24">chaos: 0..100</text>
      <text x="90" y="136" text-anchor="middle" ${MONO} font-size="9" fill="#FDA4AF">1 knob drives all</text>

      <!-- normalize() hub -->
      <rect x="192" y="88" width="106" height="44" rx="10" fill="#141418" stroke="#38BDF8" stroke-width="1.8"/>
      <text x="245" y="114" text-anchor="middle" ${MONO} font-size="10.5" font-weight="700" fill="#7DD3FC">normalize()</text>
      <line x1="158" y1="110" x2="192" y2="110" stroke="#FAF6EE" stroke-width="2"/>

      <!-- 4 output branches -->
      <g fill="none" stroke-width="2">
        <path d="M 298 110 C 325 110, 325 36, 354 36" stroke="#FBBF24"/>
        <path d="M 298 110 C 325 110, 325 85, 354 85" stroke="#38BDF8"/>
        <path d="M 298 110 C 325 110, 325 135, 354 135" stroke="#FB7185"/>
        <path d="M 298 110 C 325 110, 325 184, 354 184" stroke="#34D399"/>
      </g>

      <rect x="358" y="18" width="180" height="36" rx="8" fill="#141418" stroke="rgba(251,191,36,0.45)"/>
      <text x="370" y="40" ${MONO} font-size="10" fill="#FDE68A">count:  10 ──▶ 36</text>

      <rect x="358" y="67" width="180" height="36" rx="8" fill="#141418" stroke="rgba(56,189,248,0.45)"/>
      <text x="370" y="89" ${MONO} font-size="10" fill="#7DD3FC">radius: 70px ─▶ 150px</text>

      <rect x="358" y="117" width="180" height="36" rx="8" fill="#141418" stroke="rgba(251,113,133,0.45)"/>
      <text x="370" y="139" ${MONO} font-size="10" fill="#FDA4AF">hue:    30° ──▶ 140°</text>

      <rect x="358" y="166" width="180" height="36" rx="8" fill="#141418" stroke="rgba(52,211,153,0.45)"/>
      <text x="370" y="188" ${MONO} font-size="10" fill="#6EE7B7">pitch:  0.85× ▶ 1.35×</text>
    `,
  },

  // 13. SVG Primitives & Gotchas
  'svg-primitives-gotchas': {
    ariaLabel: 'Diagram illustrating SVG painter order where later DOM elements always paint on top regardless of z-index, and overflow visible versus hidden',
    svgBody: `
      <!-- Left: Painter's order -->
      <rect x="20" y="20" width="250" height="180" rx="12" fill="#141418" stroke="rgba(56,189,248,0.35)"/>
      <text x="34" y="42" ${SANS} font-size="11" font-weight="700" fill="#38BDF8">DOM ORDER = PAINT ORDER (NO z-index)</text>
      <circle cx="88" cy="116" r="36" fill="#A78BFA"/>
      <circle cx="136" cy="116" r="36" fill="#38BDF8"/>
      <circle cx="184" cy="116" r="36" fill="#FBBF24"/>
      <text x="88" y="120" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#09090B">#1</text>
      <text x="136" y="120" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#09090B">#2</text>
      <text x="184" y="120" text-anchor="middle" ${MONO} font-size="11" font-weight="700" fill="#09090B">#3</text>
      <text x="145" y="176" text-anchor="middle" ${MONO} font-size="9.5" fill="#FAF6EE">Later in markup → always on top</text>

      <!-- Right: overflow clipping -->
      <rect x="292" y="20" width="248" height="180" rx="12" fill="#141418" stroke="rgba(251,191,36,0.35)"/>
      <text x="306" y="42" ${SANS} font-size="11" font-weight="700" fill="#FBBF24">DEFAULT: overflow: hidden</text>
      <rect x="330" y="64" width="136" height="92" rx="4" fill="rgba(250,246,238,0.05)" stroke="#A1A1AA" stroke-dasharray="4 3"/>
      <!-- Clipped glow indicator -->
      <circle cx="466" cy="110" r="28" fill="rgba(52,211,153,0.22)" stroke="#34D399" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M 466 82 A 28 28 0 0 0 466 138 Z" fill="#34D399" opacity="0.85"/>
      <text x="398" y="114" text-anchor="middle" ${MONO} font-size="9.5" fill="#FAF6EE">&lt;svg&gt; box</text>
      <text x="416" y="176" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Set overflow: visible for bounces!</text>
    `,
  },

  // 14. Outlined Text (paint-order)
  'outlined-text-paint-order': {
    ariaLabel: 'Magnified glyph cross-section comparing default fill then stroke eating inward versus paint-order stroke fill keeping letterforms crisp',
    svgBody: `
      <!-- Left: Default fill then stroke -->
      <rect x="20" y="20" width="248" height="180" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="144" y="42" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#FB7185">DEFAULT: fill → stroke</text>
      <text x="144" y="138" text-anchor="middle" ${SANS} font-size="82" font-weight="900"
            fill="#FBBF24" stroke="#FB7185" stroke-width="11" stroke-linejoin="round" paint-order="fill stroke">Aa</text>
      <text x="144" y="176" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Inner 50% of stroke chokes the fill</text>

      <!-- Right: paint-order: stroke fill -->
      <rect x="292" y="20" width="248" height="180" rx="12" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <text x="416" y="42" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#34D399">paint-order: stroke fill</text>
      <text x="416" y="138" text-anchor="middle" ${SANS} font-size="82" font-weight="900"
            fill="#FBBF24" stroke="#38BDF8" stroke-width="12" stroke-linejoin="round" paint-order="stroke fill">Aa</text>
      <text x="416" y="176" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Fill covers inner half → crisp outer halo</text>
    `,
  },

  // 15. viewBox & Aspect Ratio
  'viewbox-aspect-ratio': {
    ariaLabel: 'Diagram showing an infinite vector coordinate plane cropped by a smaller viewBox camera frame and projected onto a screen viewport',
    svgBody: `
      <!-- Left: Infinite Vector World -->
      <rect x="20" y="26" width="234" height="168" rx="10" fill="#141418" stroke="rgba(250,246,238,0.2)"/>
      <g stroke="rgba(250,246,238,0.08)">
        <line x1="66" y1="26" x2="66" y2="194"/><line x1="112" y1="26" x2="112" y2="194"/>
        <line x1="158" y1="26" x2="158" y2="194"/><line x1="204" y1="26" x2="204" y2="194"/>
        <line x1="20" y1="68" x2="254" y2="68"/><line x1="20" y1="110" x2="254" y2="110"/>
        <line x1="20" y1="152" x2="254" y2="152"/>
      </g>
      <text x="30" y="44" ${MONO} font-size="9.5" fill="#A1A1AA">Vector Plane (0..200)</text>
      <!-- Shapes in vector world -->
      <circle cx="136" cy="112" r="24" fill="#FB7185"/>
      <polygon points="164,84 186,126 142,126" fill="#FBBF24" opacity="0.9"/>
      <rect x="44" y="140" width="28" height="28" rx="6" fill="#A78BFA" opacity="0.45"/>
      <!-- viewBox crop frame -->
      <rect x="98" y="72" width="98" height="72" rx="4" fill="rgba(56,189,248,0.12)" stroke="#38BDF8" stroke-width="2.2"/>
      <text x="147" y="160" text-anchor="middle" ${MONO} font-size="9.5" fill="#7DD3FC">viewBox="50 40 100 75"</text>

      <!-- Projection beams -->
      <line x1="196" y1="72" x2="346" y2="36" stroke="#38BDF8" stroke-width="1.4" stroke-dasharray="4 3"/>
      <line x1="196" y1="144" x2="346" y2="184" stroke="#38BDF8" stroke-width="1.4" stroke-dasharray="4 3"/>
      <text x="296" y="114" text-anchor="middle" ${MONO} font-size="10" fill="#FBBF24">2× Zoom</text>

      <!-- Right: Rendered Screen Frame -->
      <rect x="346" y="36" width="194" height="148" rx="12" fill="#141418" stroke="#34D399" stroke-width="2.2"/>
      <circle cx="424" cy="114" r="46" fill="#FB7185"/>
      <polygon points="478,60 520,142 436,142" fill="#FBBF24" opacity="0.92"/>
      <text x="443" y="203" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Screen Viewport (CSS width × height)</text>
    `,
  },

  // 16. Non-Scaling Stroke
  'non-scaling-stroke': {
    ariaLabel: 'Wave curve stretched horizontally showing distorted uneven stroke thickness versus uniform thickness with vector-effect non-scaling-stroke',
    svgBody: `
      <!-- Top: Distorted stretched stroke -->
      <rect x="20" y="18" width="520" height="86" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="34" y="38" ${SANS} font-size="11" font-weight="700" fill="#FB7185">STRETCHED 2.5× (DEFAULT STROKE BLOATS)</text>
      <g transform="translate(36 42) scale(2.5 1)">
        <path d="M 4 38 C 44 4, 72 4, 98 38 C 124 72, 152 72, 192 22"
              fill="none" stroke="#FB7185" stroke-width="4" stroke-linecap="round"/>
      </g>
      <text x="524" y="92" text-anchor="end" ${MONO} font-size="9.5" fill="#FDA4AF">vertical slopes swell to ~10px!</text>

      <!-- Bottom: non-scaling-stroke -->
      <rect x="20" y="116" width="520" height="86" rx="12" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <text x="34" y="136" ${SANS} font-size="11" font-weight="700" fill="#34D399">vector-effect="non-scaling-stroke" (UNIFORM 4px)</text>
      <g transform="translate(36 140) scale(2.5 1)">
        <path d="M 4 38 C 44 4, 72 4, 98 38 C 124 72, 152 72, 192 22"
              fill="none" stroke="#34D399" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </g>
      <text x="524" y="190" text-anchor="end" ${MONO} font-size="9.5" fill="#6EE7B7">screen-space 4px everywhere ✓</text>
    `,
  },

  // 17. SVG Path & Arcs
  'svg-path-arcs': {
    ariaLabel: 'Diagram showing two intersecting ellipses between start point P0 and end point P1 forming the 4 combinations of large-arc and sweep flags',
    svgBody: `
      <!-- Two candidate ellipses through P0(200,72) and P1(310,148) -->
      <ellipse cx="225" cy="134" rx="76" ry="66" fill="none" stroke="rgba(250,246,238,0.16)" stroke-dasharray="4 4"/>
      <ellipse cx="285" cy="86" rx="76" ry="66" fill="none" stroke="rgba(250,246,238,0.16)" stroke-dasharray="4 4"/>

      <!-- 4 arcs highlighted -->
      <!-- large=0, sweep=1 (short clockwise) -->
      <path d="M 200 72 A 76 66 0 0 1 310 148" fill="none" stroke="#34D399" stroke-width="3.2"/>
      <!-- large=0, sweep=0 (short ccw) -->
      <path d="M 200 72 A 76 66 0 0 0 310 148" fill="none" stroke="#38BDF8" stroke-width="3.2"/>
      <!-- large=1, sweep=1 (long clockwise) -->
      <path d="M 200 72 A 76 66 0 1 1 310 148" fill="none" stroke="#FBBF24" stroke-width="2.2" opacity="0.8"/>
      <!-- large=1, sweep=0 (long ccw) -->
      <path d="M 200 72 A 76 66 0 1 0 310 148" fill="none" stroke="#FB7185" stroke-width="2.2" opacity="0.8"/>

      <circle cx="200" cy="72" r="5.5" fill="#FAF6EE"/>
      <circle cx="310" cy="148" r="5.5" fill="#FAF6EE"/>
      <text x="190" y="64" text-anchor="end" ${MONO} font-size="10.5" font-weight="700" fill="#FAF6EE">P₀</text>
      <text x="320" y="160" ${MONO} font-size="10.5" font-weight="700" fill="#FAF6EE">P₁</text>

      <!-- Legend panel -->
      <rect x="382" y="22" width="160" height="176" rx="12" fill="#141418" stroke="rgba(250,246,238,0.16)"/>
      <text x="396" y="44" ${SANS} font-size="11" font-weight="700" fill="#FAF6EE">4 Arc Choices</text>
      <text x="396" y="72" ${MONO} font-size="10" fill="#34D399">large=0 sweep=1</text>
      <text x="396" y="86" ${SANS} font-size="9.5" fill="#A1A1AA">Short · Clockwise</text>
      <text x="396" y="110" ${MONO} font-size="10" fill="#38BDF8">large=0 sweep=0</text>
      <text x="396" y="124" ${SANS} font-size="9.5" fill="#A1A1AA">Short · Counter-CW</text>
      <text x="396" y="148" ${MONO} font-size="10" fill="#FBBF24">large=1 sweep=1</text>
      <text x="396" y="172" ${MONO} font-size="10" fill="#FB7185">large=1 sweep=0</text>
      <text x="20" y="34" ${MONO} font-size="10" fill="#A1A1AA">A rx ry rot large sweep x y</text>
    `,
  },

  // 18. SVG & Motion Library
  'svg-motion-animations': {
    ariaLabel: 'Three-step icon morph diagram showing 3 SVG lines interpolating continuously from a Hamburger icon into an X close icon',
    svgBody: `
      <!-- State A -->
      <rect x="26" y="36" width="132" height="132" rx="16" fill="#141418" stroke="#38BDF8" stroke-width="1.8"/>
      <line x1="58" y1="74" x2="126" y2="74" stroke="#38BDF8" stroke-width="7" stroke-linecap="round"/>
      <line x1="58" y1="102" x2="126" y2="102" stroke="#FBBF24" stroke-width="7" stroke-linecap="round"/>
      <line x1="58" y1="130" x2="126" y2="130" stroke="#FB7185" stroke-width="7" stroke-linecap="round"/>
      <text x="92" y="192" text-anchor="middle" ${MONO} font-size="10" fill="#7DD3FC">t = 0 (3 lines)</text>

      <!-- Mid morph -->
      <text x="184" y="106" text-anchor="middle" ${MONO} font-size="16" fill="#A1A1AA">→</text>
      <rect x="212" y="36" width="136" height="132" rx="16" fill="#141418" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="5 3"/>
      <line x1="246" y1="82" x2="314" y2="112" stroke="#38BDF8" stroke-width="7" stroke-linecap="round"/>
      <line x1="266" y1="102" x2="294" y2="102" stroke="#FBBF24" stroke-width="7" stroke-linecap="round" opacity="0.45"/>
      <line x1="246" y1="122" x2="314" y2="92" stroke="#FB7185" stroke-width="7" stroke-linecap="round"/>
      <text x="280" y="192" text-anchor="middle" ${MONO} font-size="10" fill="#FDE68A">t = 0.5 (spring morph)</text>

      <!-- State B -->
      <text x="374" y="106" text-anchor="middle" ${MONO} font-size="16" fill="#A1A1AA">→</text>
      <rect x="402" y="36" width="132" height="132" rx="16" fill="#141418" stroke="#34D399" stroke-width="1.8"/>
      <line x1="438" y1="72" x2="498" y2="132" stroke="#38BDF8" stroke-width="7" stroke-linecap="round"/>
      <line x1="438" y1="132" x2="498" y2="72" stroke="#FB7185" stroke-width="7" stroke-linecap="round"/>
      <text x="468" y="192" text-anchor="middle" ${MONO} font-size="10" fill="#6EE7B7">t = 1 (same DOM nodes!)</text>
    `,
  },

  // 19. Reusable Paths & IDs
  'reusable-path-data': {
    ariaLabel: 'Diagram showing a single defs path instanced by three differently styled use elements, plus unique ID scoping warning',
    svgBody: `
      <rect x="20" y="36" width="174" height="148" rx="12" fill="#141418" stroke="#A78BFA" stroke-width="1.8"/>
      <text x="34" y="58" ${MONO} font-size="10" font-weight="700" fill="#C4B5FD">&lt;defs&gt;</text>
      <path d="M 46 134 A 62 62 0 0 1 168 134" fill="none" stroke="rgba(250,246,238,0.4)" stroke-width="4" stroke-dasharray="4 4"/>
      <text x="107" y="156" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">id="arc-u1"</text>
      <text x="34" y="174" ${MONO} font-size="10" font-weight="700" fill="#C4B5FD">&lt;/defs&gt;</text>

      <!-- Fan lines -->
      <path d="M 194 110 C 224 110, 224 48, 254 48" fill="none" stroke="#FB7185" stroke-width="2"/>
      <path d="M 194 110 L 254 110" fill="none" stroke="#FBBF24" stroke-width="2"/>
      <path d="M 194 110 C 224 110, 224 172, 254 172" fill="none" stroke="#38BDF8" stroke-width="2"/>

      <rect x="258" y="24" width="282" height="44" rx="10" fill="#141418" stroke="rgba(251,113,133,0.45)"/>
      <text x="272" y="43" ${MONO} font-size="10" fill="#FDA4AF">&lt;use href="#arc-u1" stroke="#FB7185" /&gt;</text>
      <text x="272" y="58" ${MONO} font-size="9" fill="#A1A1AA">dasharray: 70 220 · speed 2.2s</text>

      <rect x="258" y="88" width="282" height="44" rx="10" fill="#141418" stroke="rgba(251,191,36,0.45)"/>
      <text x="272" y="107" ${MONO} font-size="10" fill="#FDE68A">&lt;use href="#arc-u1" stroke="#FBBF24" /&gt;</text>
      <text x="272" y="122" ${MONO} font-size="9" fill="#A1A1AA">dasharray: 55 235 · speed 2.9s</text>

      <rect x="258" y="152" width="282" height="46" rx="10" fill="rgba(52,211,153,0.12)" stroke="#34D399"/>
      <text x="272" y="171" ${MONO} font-size="10" fill="#6EE7B7">IDs are page-global! Use useId()</text>
      <text x="272" y="186" ${MONO} font-size="9" fill="#FAF6EE">Instance A → #arc-u1  |  Instance B → #arc-u2</text>
    `,
  },

  // 20. Self-Drawing Paths
  'self-drawing-trick': {
    ariaLabel: 'Diagram showing a normalized pathLength 1 stroke sliding from stroke-dashoffset 1 hidden in the gap to 0 fully drawn',
    svgBody: `
      <text x="24" y="28" ${SANS} font-size="11" font-weight="700" fill="#FAF6EE">NORMALIZED pathLength="1"  ·  stroke-dasharray: 1 1</text>

      <!-- Step 1: offset = 1.0 (hidden) -->
      <text x="24" y="64" ${MONO} font-size="10" fill="#FB7185">dashoffset: 1.0</text>
      <rect x="138" y="48" width="180" height="24" rx="6" fill="rgba(251,113,133,0.15)" stroke="#FB7185" stroke-dasharray="4 3"/>
      <text x="228" y="64" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">1.0 EMPTY GAP (in view)</text>
      <rect x="318" y="48" width="180" height="24" rx="6" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" opacity="0.4"/>
      <text x="408" y="64" text-anchor="middle" ${MONO} font-size="9.5" fill="#7DD3FC">1.0 SOLID (off-path)</text>

      <!-- Step 2: offset = 0.5 (half drawn) -->
      <text x="24" y="118" ${MONO} font-size="10" fill="#FBBF24">dashoffset: 0.5</text>
      <rect x="138" y="102" width="90" height="24" rx="6" fill="#38BDF8"/>
      <rect x="228" y="102" width="90" height="24" rx="6" fill="rgba(250,246,238,0.06)" stroke="#A1A1AA" stroke-dasharray="4 3"/>
      <text x="183" y="118" text-anchor="middle" ${MONO} font-size="9.5" font-weight="700" fill="#09090B">50% drawn</text>
      <text x="273" y="118" text-anchor="middle" ${MONO} font-size="9.5" fill="#A1A1AA">50% gap</text>

      <!-- Step 3: offset = 0.0 (complete) -->
      <text x="24" y="172" ${MONO} font-size="10" fill="#34D399">dashoffset: 0.0</text>
      <rect x="138" y="156" width="180" height="24" rx="6" fill="#34D399"/>
      <text x="228" y="172" text-anchor="middle" ${MONO} font-size="9.5" font-weight="700" fill="#09090B">100% REVEALED ✓</text>

      <!-- Viewport bracket around 0..1 -->
      <rect x="134" y="40" width="188" height="150" rx="10" fill="none" stroke="#FBBF24" stroke-width="1.8"/>
      <text x="228" y="206" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">Visible Path Window [0 → 1]</text>
    `,
  },

  // 21. Spring Physics Intuition
  'spring-physics-intuition': {
    ariaLabel: 'Spring displacement curves comparing underdamped oscillation, critically damped fastest settle, and overdamped slow creep',
    svgBody: `
      <line x1="48" y1="184" x2="368" y2="184" stroke="rgba(250,246,238,0.28)"/>
      <line x1="48" y1="26" x2="48" y2="184" stroke="rgba(250,246,238,0.28)"/>
      <!-- Target y = 1.0 line -->
      <line x1="48" y1="78" x2="368" y2="78" stroke="rgba(250,246,238,0.3)" stroke-dasharray="5 4"/>
      <text x="42" y="82" text-anchor="end" ${MONO} font-size="10" fill="#FAF6EE">1.0</text>
      <text x="42" y="186" text-anchor="end" ${MONO} font-size="10" fill="#A1A1AA">0</text>
      <text x="208" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#A1A1AA">Time →</text>

      <!-- Underdamped (bouncy) -->
      <path d="M 48 184 C 82 184, 96 28, 130 34 C 164 40, 174 106, 206 96 C 236 86, 248 70, 276 76 C 304 82, 326 78, 364 78"
            fill="none" stroke="#FB7185" stroke-width="2.8"/>
      <!-- Critically damped -->
      <path d="M 48 184 C 94 184, 118 82, 186 78 L 364 78"
            fill="none" stroke="#34D399" stroke-width="2.8"/>
      <!-- Overdamped -->
      <path d="M 48 184 C 122 182, 200 108, 364 82"
            fill="none" stroke="#38BDF8" stroke-width="2.6" stroke-dasharray="6 3"/>

      <!-- Legend -->
      <rect x="384" y="24" width="156" height="168" rx="12" fill="#141418" stroke="rgba(250,246,238,0.15)"/>
      <text x="398" y="46" ${SANS} font-size="11" font-weight="700" fill="#FAF6EE">Damping Regimes</text>
      <text x="398" y="74" ${MONO} font-size="10" font-weight="700" fill="#FB7185">● Underdamped</text>
      <text x="398" y="88" ${SANS} font-size="9.5" fill="#A1A1AA">ζ &lt; 1 · Playful bounce</text>
      <text x="398" y="114" ${MONO} font-size="10" font-weight="700" fill="#34D399">● Critical</text>
      <text x="398" y="128" ${SANS} font-size="9.5" fill="#A1A1AA">ζ = 1 · Fastest, 0 bounce</text>
      <text x="398" y="154" ${MONO} font-size="10" font-weight="700" fill="#38BDF8">● Overdamped</text>
      <text x="398" y="168" ${SANS} font-size="9.5" fill="#A1A1AA">ζ &gt; 1 · Heavy, syrupy</text>
    `,
  },

  // 22. CSS linear() Springs
  'css-linear-springs': {
    ariaLabel: 'Continuous spring physics curve sampled into discrete piecewise-linear points for CSS linear() timing function',
    svgBody: `
      <line x1="40" y1="180" x2="366" y2="180" stroke="rgba(250,246,238,0.25)"/>
      <line x1="40" y1="78" x2="366" y2="78" stroke="rgba(250,246,238,0.25)" stroke-dasharray="4 4"/>
      <text x="34" y="82" text-anchor="end" ${MONO} font-size="9.5" fill="#FAF6EE">1.0</text>
      <!-- Continuous reference curve -->
      <path d="M 40 180 C 76 180, 92 26, 128 34 C 164 42, 178 104, 214 94 C 248 84, 272 72, 310 78 L 360 78"
            fill="none" stroke="rgba(56,189,248,0.35)" stroke-width="6"/>
      <!-- Piecewise linear polyline -->
      <polyline points="40,180 68,162 92,98 112,42 132,34 156,64 182,95 214,94 256,76 306,79 360,78"
                fill="none" stroke="#FBBF24" stroke-width="2.4"/>
      <!-- Sample nodes -->
      <g fill="#FBBF24" stroke="#09090B" stroke-width="1.5">
        <circle cx="40" cy="180" r="4.5"/><circle cx="68" cy="162" r="4.5"/><circle cx="92" cy="98" r="4.5"/>
        <circle cx="112" cy="42" r="4.5"/><circle cx="132" cy="34" r="4.5"/><circle cx="156" cy="64" r="4.5"/>
        <circle cx="182" cy="95" r="4.5"/><circle cx="214" cy="94" r="4.5"/><circle cx="256" cy="76" r="4.5"/>
        <circle cx="306" cy="79" r="4.5"/><circle cx="360" cy="78" r="4.5"/>
      </g>
      <text x="200" y="202" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDE68A">Sampled ODE stops → linear(0, 0.21 4%, 1.22 19%, ..., 1)</text>

      <!-- Right callout box -->
      <rect x="384" y="26" width="156" height="162" rx="12" fill="#141418" stroke="rgba(251,191,36,0.38)"/>
      <text x="398" y="48" ${SANS} font-size="11" font-weight="700" fill="#FBBF24">Pair 2 Tokens</text>
      <text x="398" y="72" ${MONO} font-size="9.5" fill="#6EE7B7">--spring-curve</text>
      <text x="398" y="88" ${MONO} font-size="9.5" fill="#7DD3FC">--spring-time</text>
      <line x1="398" y1="104" x2="526" y2="104" stroke="rgba(250,246,238,0.14)"/>
      <text x="398" y="124" ${SANS} font-size="10" font-weight="700" fill="#FB7185">Tradeoff:</text>
      <text x="398" y="142" ${SANS} font-size="9.5" fill="#A1A1AA">GPU-fast &amp; zero JS,</text>
      <text x="398" y="157" ${SANS} font-size="9.5" fill="#A1A1AA">but mid-flight interrupt</text>
      <text x="398" y="172" ${SANS} font-size="9.5" fill="#A1A1AA">resets velocity.</text>
    `,
  },

  // 23. SVG Transform Origin
  'svg-transforms-origin': {
    ariaLabel: 'Side-by-side comparison of SVG rotation orbiting the viewport top-left corner versus spinning cleanly in place with transform-box fill-box',
    svgBody: `
      <!-- Left: Default view-box orbit -->
      <text x="142" y="24" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#FB7185">DEFAULT: transform-box: view-box</text>
      <rect x="32" y="36" width="220" height="148" rx="10" fill="#141418" stroke="rgba(251,113,133,0.4)"/>
      <circle cx="32" cy="36" r="6" fill="#FB7185"/>
      <text x="44" y="50" ${MONO} font-size="9.5" fill="#FDA4AF">Pivot (0, 0)</text>
      <!-- Giant orbit arc -->
      <path d="M 164 88 A 142 142 0 0 1 92 162" fill="none" stroke="#FB7185" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="32" y1="36" x2="164" y2="88" stroke="rgba(251,113,133,0.45)" stroke-dasharray="3 3"/>
      <rect x="148" y="72" width="32" height="32" rx="6" fill="#A78BFA" opacity="0.45"/>
      <rect x="78" y="142" width="32" height="32" rx="6" fill="#FB7185" transform="rotate(35 94 158)"/>
      <text x="142" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Swings wildly around SVG corner!</text>

      <!-- Right: fill-box center spin -->
      <text x="418" y="24" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#34D399">FIX: transform-box: fill-box</text>
      <rect x="308" y="36" width="220" height="148" rx="10" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <rect x="394" y="86" width="48" height="48" rx="8" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-dasharray="3 3"/>
      <rect x="394" y="86" width="48" height="48" rx="8" fill="rgba(52,211,153,0.32)" stroke="#34D399" stroke-width="2.2" transform="rotate(32 418 110)"/>
      <circle cx="418" cy="110" r="4.5" fill="#FBBF24"/>
      <text x="418" y="156" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">Local pivot (50%, 50%)</text>
      <text x="418" y="204" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Spins cleanly around its own center ✓</text>
    `,
  },

  // 24. SVG Masks & Filters
  'svg-masks-gotchas': {
    ariaLabel: 'Luminance mask equation showing Source circle multiplied by White-outer Black-inner mask yielding a transparent ring cutout',
    svgBody: `
      <!-- Source -->
      <rect x="20" y="32" width="144" height="144" rx="12" fill="#141418" stroke="rgba(250,246,238,0.18)"/>
      <circle cx="92" cy="104" r="44" fill="#FB7185"/>
      <text x="92" y="196" text-anchor="middle" ${MONO} font-size="10" fill="#FAF6EE">Source Graphic</text>

      <text x="184" y="110" text-anchor="middle" ${MONO} font-size="20" font-weight="700" fill="#FBBF24">×</text>

      <!-- Mask -->
      <rect x="204" y="32" width="152" height="144" rx="12" fill="#050507" stroke="#A1A1AA" stroke-width="1.6"/>
      <circle cx="280" cy="104" r="44" fill="#FFFFFF"/>
      <circle cx="280" cy="104" r="24" fill="#000000"/>
      <text x="280" y="108" text-anchor="middle" ${MONO} font-size="9" fill="#A1A1AA">0%</text>
      <text x="280" y="72" text-anchor="middle" ${MONO} font-size="8.5" font-weight="700" fill="#09090B">100%</text>
      <text x="280" y="196" text-anchor="middle" ${MONO} font-size="10" fill="#FAF6EE">Luminance &lt;mask&gt;</text>

      <text x="376" y="110" text-anchor="middle" ${MONO} font-size="20" font-weight="700" fill="#34D399">=</text>

      <!-- Result -->
      <rect x="396" y="32" width="144" height="144" rx="12" fill="#141418" stroke="#34D399" stroke-width="1.8"/>
      <circle cx="468" cy="104" r="34" fill="none" stroke="#FB7185" stroke-width="20"/>
      <text x="468" y="196" text-anchor="middle" ${MONO} font-size="10" fill="#6EE7B7">Crisp Ring Output</text>
    `,
  },

  // 25. 4 Animation Categories
  'animation-categories': {
    ariaLabel: '2 by 2 matrix organizing animation purposes into Tangible, Informative, Attention-Focusing, and Joyful by frequency and prominence',
    svgBody: `
      <rect x="22" y="20" width="250" height="84" rx="12" fill="rgba(56,189,248,0.14)" stroke="#38BDF8"/>
      <text x="38" y="44" ${SANS} font-size="12" font-weight="700" fill="#7DD3FC">1. TANGIBLE</text>
      <text x="38" y="64" ${SANS} font-size="10.5" fill="#FAF6EE">Direct physical response to input</text>
      <text x="38" y="84" ${MONO} font-size="9.5" fill="#A1A1AA">High freq · 80–160ms · subtle</text>

      <rect x="288" y="20" width="250" height="84" rx="12" fill="rgba(52,211,153,0.14)" stroke="#34D399"/>
      <text x="304" y="44" ${SANS} font-size="12" font-weight="700" fill="#6EE7B7">2. INFORMATIVE</text>
      <text x="304" y="64" ${SANS} font-size="10.5" fill="#FAF6EE">Shows spatial origin &amp; state change</text>
      <text x="304" y="84" ${MONO} font-size="9.5" fill="#A1A1AA">Med freq · 200–350ms · clear</text>

      <rect x="22" y="118" width="250" height="84" rx="12" fill="rgba(251,191,36,0.14)" stroke="#FBBF24"/>
      <text x="38" y="142" ${SANS} font-size="12" font-weight="700" fill="#FDE68A">3. ATTENTION-FOCUSING</text>
      <text x="38" y="162" ${SANS} font-size="10.5" fill="#FAF6EE">Guides eye to errors or live updates</text>
      <text x="38" y="182" ${MONO} font-size="9.5" fill="#A1A1AA">Low freq · crisp &amp; purposeful</text>

      <rect x="288" y="118" width="250" height="84" rx="12" fill="rgba(251,113,133,0.16)" stroke="#FB7185"/>
      <text x="304" y="142" ${SANS} font-size="12" font-weight="700" fill="#FDA4AF">4. JOYFUL</text>
      <text x="304" y="162" ${SANS} font-size="10.5" fill="#FAF6EE">Memorable peaks &amp; milestone rewards</text>
      <text x="304" y="182" ${MONO} font-size="9.5" fill="#A1A1AA">Rare · expressive &amp; celebratory</text>
    `,
  },

  // 26. Button Scaling Trick
  'button-scaling-trick': {
    ariaLabel: 'Side-by-side comparison of scaling an entire button causing uneven padding and text blur versus expanding only a decoupled background layer uniformly',
    svgBody: `
      <!-- Left: Naive whole-button scale -->
      <rect x="20" y="20" width="248" height="180" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="144" y="42" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#FB7185">NAIVE: button { scale(1.12) }</text>
      <!-- Original outline -->
      <rect x="64" y="88" width="160" height="44" rx="12" fill="none" stroke="rgba(250,246,238,0.28)" stroke-dasharray="4 3"/>
      <!-- Scaled box (uneven horizontal vs vertical growth) -->
      <rect x="48" y="84" width="192" height="52" rx="14" fill="rgba(251,113,133,0.25)" stroke="#FB7185" stroke-width="2"/>
      <text x="144" y="115" text-anchor="middle" ${SANS} font-size="15" font-weight="700" fill="#FAF6EE" opacity="0.82">Submit Order</text>
      <text x="56" y="75" ${MONO} font-size="9" fill="#FBBF24">+16px X</text>
      <text x="198" y="75" ${MONO} font-size="9" fill="#FDA4AF">+4px Y</text>
      <text x="144" y="176" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Uneven margins + blurry scaled text</text>

      <!-- Right: Decoupled bg layer -->
      <rect x="292" y="20" width="248" height="180" rx="12" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <text x="416" y="42" text-anchor="middle" ${SANS} font-size="11" font-weight="700" fill="#34D399">TRICK: EXPAND ONLY .bg LAYER</text>
      <!-- Uniform +6px expansion on all 4 sides -->
      <rect x="330" y="82" width="172" height="56" rx="16" fill="rgba(52,211,153,0.26)" stroke="#34D399" stroke-width="2"/>
      <rect x="336" y="88" width="160" height="44" rx="12" fill="none" stroke="rgba(250,246,238,0.35)" stroke-dasharray="4 3"/>
      <text x="416" y="115" text-anchor="middle" ${SANS} font-size="13.5" font-weight="700" fill="#FAF6EE">Submit Order</text>
      <text x="416" y="74" text-anchor="middle" ${MONO} font-size="9" fill="#6EE7B7">+6px uniform all sides · text 1:1</text>
      <text x="416" y="176" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Symmetric padding + razor-sharp type ✓</text>
    `,
  },

  // 27. Boops!
  'boops': {
    ariaLabel: 'Timeline comparing standard hover state stuck displaced while hovering versus a transient 150ms boop impulse that springs back immediately',
    svgBody: `
      <!-- Top: Standard Hover -->
      <rect x="20" y="18" width="520" height="86" rx="12" fill="#141418" stroke="rgba(251,113,133,0.32)"/>
      <text x="34" y="38" ${SANS} font-size="11" font-weight="700" fill="#FB7185">STANDARD :hover  (STUCK TILTED WHILE HOVERING)</text>
      <line x1="40" y1="84" x2="516" y2="84" stroke="rgba(250,246,238,0.2)"/>
      <path d="M 40 84 L 116 84 C 130 84, 134 52, 154 52 L 420 52 C 440 52, 448 84, 468 84 L 516 84"
            fill="none" stroke="#FB7185" stroke-width="2.8"/>
      <text x="285" y="70" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">held frozen at 15° until cursor leaves</text>

      <!-- Bottom: Boop impulse -->
      <rect x="20" y="116" width="520" height="86" rx="12" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <text x="34" y="136" ${SANS} font-size="11" font-weight="700" fill="#34D399">BOOP!  (150ms TRANSIENT IMPULSE + SPRING RETURN)</text>
      <line x1="40" y1="182" x2="516" y2="182" stroke="rgba(250,246,238,0.2)"/>
      <rect x="116" y="144" width="62" height="38" rx="4" fill="rgba(251,191,36,0.16)"/>
      <path d="M 40 182 L 116 182 C 134 182, 144 142, 168 148 C 194 154, 210 192, 240 180 C 266 172, 286 182, 516 182"
            fill="none" stroke="#34D399" stroke-width="3"/>
      <text x="147" y="196" text-anchor="middle" ${MONO} font-size="9" fill="#FBBF24">~150ms</text>
      <text x="358" y="168" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Snaps back to rest while cursor is still hovering ✓</text>
    `,
  },

  // 28. Squash and Stretch
  'squash-and-stretch': {
    ariaLabel: 'Parabolic bounce arc showing volume conservation across impact squash, upward stretch, weightless apex, and falling stretch',
    svgBody: `
      <line x1="30" y1="178" x2="530" y2="178" stroke="rgba(250,246,238,0.3)" stroke-width="2"/>
      <!-- Parabolic trajectory -->
      <path d="M 86 158 Q 280 -10 474 158" fill="none" stroke="rgba(250,246,238,0.22)" stroke-width="1.8" stroke-dasharray="5 4"/>

      <!-- Pose 1: Impact Squash (origin bottom) -->
      <ellipse cx="86" cy="164" rx="28" ry="14" fill="#FB7185"/>
      <text x="86" y="198" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Impact: 1.28 × 0.78</text>

      <!-- Pose 2: Launch Stretch -->
      <ellipse cx="176" cy="96" rx="16" ry="25" fill="#FBBF24" transform="rotate(18 176 96)"/>
      <text x="176" y="142" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDE68A">Stretch: 0.82 × 1.22</text>

      <!-- Pose 3: Apex Neutral -->
      <circle cx="280" cy="54" r="20" fill="#34D399"/>
      <text x="280" y="24" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Apex: 1.0 × 1.0 (v = 0)</text>

      <!-- Pose 4: Fall Stretch -->
      <ellipse cx="384" cy="96" rx="16" ry="25" fill="#38BDF8" transform="rotate(-18 384 96)"/>
      <text x="384" y="142" text-anchor="middle" ${MONO} font-size="9.5" fill="#7DD3FC">Fall: 0.82 × 1.22</text>

      <!-- Pose 5: Landing Squash -->
      <ellipse cx="474" cy="164" rx="28" ry="14" fill="#FB7185"/>
      <text x="474" y="198" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">Area = constant!</text>
    `,
  },

  // 29. Asymmetrical Animations
  'asymmetrical-animations': {
    ariaLabel: 'Graph comparing a fast 100ms hover-in ramp against a slow 550ms hover-out decay driven by CSS selector timing override',
    svgBody: `
      <line x1="42" y1="176" x2="520" y2="176" stroke="rgba(250,246,238,0.25)"/>
      <line x1="42" y1="34" x2="42" y2="176" stroke="rgba(250,246,238,0.25)"/>
      <!-- Hover highlight zone -->
      <rect x="96" y="38" width="150" height="138" fill="rgba(52,211,153,0.1)"/>
      <text x="171" y="54" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">:hover ACTIVE</text>

      <!-- Curve: steep 100ms rise, flat hold, gentle 550ms decay -->
      <path d="M 42 176 L 96 176 C 108 176, 112 68, 134 68 L 246 68 C 310 68, 360 176, 486 176 L 518 176"
            fill="none" stroke="#FBBF24" stroke-width="3.2"/>

      <!-- Annotations -->
      <line x1="96" y1="176" x2="134" y2="176" stroke="#34D399" stroke-width="4"/>
      <text x="115" y="196" text-anchor="middle" ${MONO} font-size="10" font-weight="700" fill="#34D399">100ms IN</text>

      <line x1="246" y1="176" x2="486" y2="176" stroke="#38BDF8" stroke-width="4"/>
      <text x="366" y="196" text-anchor="middle" ${MONO} font-size="10" font-weight="700" fill="#38BDF8">550ms OUT (lingers smoothly)</text>

      <!-- Rule callout -->
      <rect x="330" y="38" width="194" height="62" rx="10" fill="#141418" stroke="rgba(250,246,238,0.18)"/>
      <text x="342" y="58" ${MONO} font-size="9.5" fill="#7DD3FC">.el       { 550ms } /* exit */</text>
      <text x="342" y="76" ${MONO} font-size="9.5" fill="#6EE7B7">.el:hover { 100ms } /* enter */</text>
      <text x="342" y="92" ${SANS} font-size="9" fill="#A1A1AA">Target state’s timing always wins</text>
    `,
  },

  // 30. Action-Driven Animations
  'action-driven-animations': {
    ariaLabel: 'Branching exit diagram showing one card exiting upward on Approve, rightward on Archive, and collapsing downward on Delete',
    svgBody: `
      <!-- Center card -->
      <rect x="36" y="72" width="144" height="76" rx="14" fill="#141418" stroke="#FAF6EE" stroke-width="1.8"/>
      <text x="108" y="106" text-anchor="middle" ${SANS} font-size="12" font-weight="700" fill="#FAF6EE">Active Card</text>
      <text x="108" y="124" text-anchor="middle" ${MONO} font-size="9.5" fill="#A1A1AA">Same final state:</text>
      <text x="108" y="138" text-anchor="middle" ${MONO} font-size="9.5" fill="#FBBF24">removed from DOM</text>

      <!-- 3 diverging exit curves -->
      <path d="M 180 94 C 242 94, 260 44, 324 44" fill="none" stroke="#34D399" stroke-width="2.6"/>
      <path d="M 180 110 L 324 110" fill="none" stroke="#38BDF8" stroke-width="2.6"/>
      <path d="M 180 126 C 242 126, 260 176, 324 176" fill="none" stroke="#FB7185" stroke-width="2.6"/>

      <!-- Outcome 1: Approve -->
      <rect x="330" y="20" width="208" height="46" rx="10" fill="rgba(52,211,153,0.16)" stroke="#34D399"/>
      <text x="346" y="40" ${SANS} font-size="11" font-weight="700" fill="#6EE7B7">✓ Approve → Lifts Up</text>
      <text x="346" y="56" ${MONO} font-size="9.5" fill="#FAF6EE">translateY(-60px) scale(1.04)</text>

      <!-- Outcome 2: Archive -->
      <rect x="330" y="87" width="208" height="46" rx="10" fill="rgba(56,189,248,0.16)" stroke="#38BDF8"/>
      <text x="346" y="107" ${SANS} font-size="11" font-weight="700" fill="#7DD3FC">↘ Archive → Slides to Tray</text>
      <text x="346" y="123" ${MONO} font-size="9.5" fill="#FAF6EE">translateX(140px) rotate(6deg)</text>

      <!-- Outcome 3: Delete -->
      <rect x="330" y="154" width="208" height="46" rx="10" fill="rgba(251,113,133,0.16)" stroke="#FB7185"/>
      <text x="346" y="174" ${SANS} font-size="11" font-weight="700" fill="#FDA4AF">✕ Delete → Shakes &amp; Drops</text>
      <text x="346" y="190" ${MONO} font-size="9.5" fill="#FAF6EE">scale(0.84) translateY(32px)</text>
    `,
  },

  // 31. Nested Transforms
  'nested-transforms': {
    ariaLabel: 'Hierarchical parent and child pivot diagram showing a juice carton rotating around base hinge O1 while its nested straw rotates around local hinge O2 with a 45ms delay',
    svgBody: `
      <!-- Left: Visual joint rig -->
      <rect x="26" y="20" width="240" height="180" rx="12" fill="#141418" stroke="rgba(167,139,250,0.4)"/>
      <!-- Parent carton rotated -8deg around O1(142, 162) -->
      <g transform="rotate(-10 142 162)">
        <rect x="108" y="84" width="68" height="84" rx="10" fill="rgba(251,113,133,0.28)" stroke="#FB7185" stroke-width="2.2"/>
        <text x="142" y="128" text-anchor="middle" ${MONO} font-size="10" font-weight="700" fill="#FAF6EE">Parent</text>
        <!-- Child straw rotated +18deg around local O2(152, 84) -->
        <g transform="rotate(18 152 84)">
          <path d="M 152 84 L 152 44 L 182 32" fill="none" stroke="#38BDF8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <circle cx="152" cy="84" r="5" fill="#FBBF24"/>
        <text x="164" y="80" ${MONO} font-size="9.5" fill="#FBBF24">O₂ (child)</text>
      </g>
      <circle cx="142" cy="162" r="5.5" fill="#34D399"/>
      <text x="142" y="186" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">O₁ (parent base hinge)</text>

      <!-- Right: Timeline composition -->
      <rect x="288" y="20" width="252" height="180" rx="12" fill="#141418" stroke="rgba(56,189,248,0.35)"/>
      <text x="304" y="44" ${SANS} font-size="11" font-weight="700" fill="#FAF6EE">Compound Motion + Follow-Through</text>
      <text x="304" y="74" ${MONO} font-size="10" fill="#FDA4AF">Parent: rotate(-10deg) @ 0ms</text>
      <rect x="304" y="82" width="166" height="16" rx="5" fill="#FB7185"/>
      <text x="304" y="124" ${MONO} font-size="10" fill="#7DD3FC">Child:  rotate(+18deg) @ +45ms</text>
      <rect x="342" y="132" width="166" height="16" rx="5" fill="#38BDF8"/>
      <text x="304" y="176" ${SANS} font-size="10" fill="#A1A1AA">Child inherits parent’s arc AND whips</text>
      <text x="304" y="190" ${SANS} font-size="10" fill="#A1A1AA">around its own joint 45ms later.</text>
    `,
  },

  // 32. Staggered Animations
  'staggered-animations': {
    ariaLabel: 'Staircase timeline showing 6 list items offset by 45ms each using CSS index variable, with a max delay cap preventing deep items from lagging',
    svgBody: `
      <text x="24" y="26" ${SANS} font-size="11" font-weight="700" fill="#FAF6EE">STAGGER STAIRCASE: delay = min(var(--i), 4) × 45ms</text>
      <!-- Cap line -->
      <line x1="316" y1="38" x2="316" y2="196" stroke="#FB7185" stroke-width="1.8" stroke-dasharray="5 3"/>
      <text x="322" y="50" ${MONO} font-size="9.5" fill="#FDA4AF">Max cap (180ms)</text>

      <!-- Rows -->
      <g ${MONO} font-size="10">
        <text x="24" y="66" fill="#A1A1AA">--i: 0</text>
        <rect x="86" y="52" width="150" height="18" rx="5" fill="#38BDF8"/>
        <text x="244" y="65" font-size="9" fill="#7DD3FC">0ms</text>

        <text x="24" y="92" fill="#A1A1AA">--i: 1</text>
        <rect x="132" y="78" width="150" height="18" rx="5" fill="#34D399"/>
        <text x="290" y="91" font-size="9" fill="#6EE7B7">45ms</text>

        <text x="24" y="118" fill="#A1A1AA">--i: 2</text>
        <rect x="178" y="104" width="150" height="18" rx="5" fill="#FBBF24"/>
        <text x="336" y="117" font-size="9" fill="#FDE68A">90ms</text>

        <text x="24" y="144" fill="#A1A1AA">--i: 3</text>
        <rect x="224" y="130" width="150" height="18" rx="5" fill="#A78BFA"/>
        <text x="382" y="143" font-size="9" fill="#C4B5FD">135ms</text>

        <text x="24" y="170" fill="#A1A1AA">--i: 4</text>
        <rect x="270" y="156" width="150" height="18" rx="5" fill="#FB7185"/>
        <text x="428" y="169" font-size="9" fill="#FDA4AF">180ms</text>

        <text x="24" y="196" fill="#FBBF24">--i: 5+</text>
        <rect x="270" y="182" width="150" height="18" rx="5" fill="rgba(251,113,133,0.45)" stroke="#FB7185" stroke-dasharray="3 2"/>
        <text x="428" y="195" font-size="9" fill="#FBBF24">clamped @ 180ms ✓</text>
      </g>
    `,
  },

  // 33. Adaptive Animations
  'personalized-animations': {
    ariaLabel: 'Graph plotting motion duration scale descending from 1.0x on first visit down to a 0.25x clamped floor for power users',
    svgBody: `
      <line x1="56" y1="176" x2="516" y2="176" stroke="rgba(250,246,238,0.28)"/>
      <line x1="56" y1="28" x2="56" y2="176" stroke="rgba(250,246,238,0.28)"/>
      <text x="48" y="48" text-anchor="end" ${MONO} font-size="10" fill="#FBBF24">1.0×</text>
      <text x="48" y="146" text-anchor="end" ${MONO} font-size="10" fill="#34D399">0.25×</text>

      <!-- Clamped ramp curve -->
      <path d="M 86 44 L 336 142 L 500 142" fill="none" stroke="#38BDF8" stroke-width="3.2"/>
      <circle cx="86" cy="44" r="6" fill="#FB7185"/>
      <circle cx="211" cy="93" r="5" fill="#FBBF24"/>
      <circle cx="336" cy="142" r="6" fill="#34D399"/>
      <circle cx="468" cy="142" r="5" fill="#34D399"/>

      <text x="86" y="28" text-anchor="middle" ${MONO} font-size="9.5" fill="#FDA4AF">1st Visit (Full delight)</text>
      <text x="236" y="82" ${MONO} font-size="9.5" fill="#FDE68A">clampedNormalize()</text>
      <text x="418" y="128" text-anchor="middle" ${MONO} font-size="9.5" fill="#6EE7B7">Power User Floor (snappy 0.25×)</text>

      <!-- X-axis ticks -->
      <g ${MONO} font-size="9.5" fill="#A1A1AA" text-anchor="middle">
        <text x="86" y="194">Use #1</text>
        <text x="211" y="194">Use #4</text>
        <text x="336" y="194">Use #8</text>
        <text x="468" y="194">Use #20+</text>
      </g>
    `,
  },

  // 34. Web Sound Design
  'sound-design-tips': {
    ariaLabel: 'Audio waveform comparison showing repetitive identical robotic pulses versus subtly pitch-varied organic pulses and rising ON/OFF toggle pairs',
    svgBody: `
      <!-- Top: Robotic identical clicks -->
      <rect x="20" y="18" width="520" height="82" rx="12" fill="#141418" stroke="rgba(251,113,133,0.35)"/>
      <text x="34" y="38" ${SANS} font-size="11" font-weight="700" fill="#FB7185">ROBOTIC: IDENTICAL SAMPLE EVERY CLICK</text>
      <g fill="#FB7185">
        <rect x="52" y="54" width="12" height="30" rx="4"/><rect x="112" y="54" width="12" height="30" rx="4"/>
        <rect x="172" y="54" width="12" height="30" rx="4"/><rect x="232" y="54" width="12" height="30" rx="4"/>
        <rect x="292" y="54" width="12" height="30" rx="4"/>
      </g>
      <text x="340" y="73" ${MONO} font-size="9.5" fill="#FDA4AF">440Hz · 440Hz · 440Hz → fatiguing</text>

      <!-- Bottom: Organic pitch variation + ON/OFF pair -->
      <rect x="20" y="114" width="520" height="88" rx="12" fill="#141418" stroke="rgba(52,211,153,0.42)"/>
      <text x="34" y="134" ${SANS} font-size="11" font-weight="700" fill="#34D399">PHYSICAL: ±6% PITCH JITTER + ON/OFF PAIRS</text>
      <!-- Varied bars -->
      <rect x="52" y="156" width="12" height="28" rx="4" fill="#38BDF8"/>
      <rect x="84" y="148" width="12" height="36" rx="4" fill="#34D399"/>
      <rect x="116" y="159" width="12" height="25" rx="4" fill="#FBBF24"/>
      <rect x="148" y="151" width="12" height="33" rx="4" fill="#A78BFA"/>
      <rect x="180" y="145" width="12" height="39" rx="4" fill="#34D399"/>
      <text x="122" y="196" text-anchor="middle" ${MONO} font-size="9" fill="#A1A1AA">natural micro-detune</text>

      <!-- ON / OFF pitch pair -->
      <rect x="256" y="144" width="122" height="44" rx="8" fill="rgba(52,211,153,0.16)" stroke="#34D399"/>
      <text x="317" y="164" text-anchor="middle" ${MONO} font-size="10" font-weight="700" fill="#6EE7B7">ON  ↗ 520→680Hz</text>
      <text x="317" y="179" text-anchor="middle" ${SANS} font-size="9" fill="#FAF6EE">bright rising pop</text>

      <rect x="394" y="144" width="130" height="44" rx="8" fill="rgba(56,189,248,0.14)" stroke="#38BDF8"/>
      <text x="459" y="164" text-anchor="middle" ${MONO} font-size="10" font-weight="700" fill="#7DD3FC">OFF ↘ 440→310Hz</text>
      <text x="459" y="179" text-anchor="middle" ${SANS} font-size="9" fill="#FAF6EE">soft falling settle</text>
    `,
  },
};

export function renderTrickIllustration(trickId: string, caption: string): TemplateResult {
  const spec = ILLUSTRATIONS[trickId];
  if (!spec) {
    return html``;
  }

  return html`
    <figure class="ww-diagram-frame m-0">
      <div class="ww-diagram-canvas">
        <svg
          viewBox="0 0 560 220"
          class="w-full h-auto block"
          role="img"
          aria-label=${spec.ariaLabel}
        >
          ${unsafeSVG(spec.svgBody)}
        </svg>
      </div>
      <figcaption class="ww-diagram-caption">${renderRichText(caption)}</figcaption>
    </figure>
  `;
}
