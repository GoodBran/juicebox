import { html, type TemplateResult } from 'lit-html';

/**
 * Lightweight, pure-CSS/SVG live animated thumbnails for every trick (#01–#34)
 * and all 5 Arcade tools. Respects prefers-reduced-motion automatically via CSS.
 */
export function renderTrickPreview(id: string): TemplateResult {
  switch (id) {
    case 'particle-lifecycle':
      return html`
        <div class="pv-canvas">
          <div class="pv-dot pv-pop-a" style="--px:-46px;--py:-28px;background:#FFE500;"></div>
          <div class="pv-dot pv-pop-b" style="--px:48px;--py:-22px;background:#00E5FF;"></div>
          <div class="pv-dot pv-pop-a" style="--px:-38px;--py:30px;background:#FF3D8B;"></div>
          <div class="pv-dot pv-pop-b" style="--px:42px;--py:26px;background:#00E676;"></div>
          <div class="pv-dot pv-pop-a" style="--px:4px;--py:-40px;background:#FFE500;"></div>
          <div class="pv-chip" style="background:#FFE500;color:#111;">★ SPAWN</div>
        </div>
      `;

    case 'containment-strategies':
      return html`
        <div class="pv-canvas">
          <div class="w-32 h-20 border-2 border-dashed border-[#FFE500] relative">
            <span class="pv-dot" style="left:6px;top:6px;background:#FF3D8B;"></span>
            <span class="pv-dot" style="right:6px;top:6px;background:#FF3D8B;"></span>
            <span class="pv-dot" style="left:6px;bottom:6px;background:#FF3D8B;"></span>
            <span class="pv-dot" style="right:6px;bottom:6px;background:#FF3D8B;"></span>
            <span class="pv-dot pv-float" style="left:50%;top:50%;transform:translate(-50%,-50%);background:#00E5FF;"></span>
            <span class="pv-dot pv-float-b" style="left:28%;top:40%;background:#00E676;"></span>
            <span class="pv-dot pv-float" style="left:70%;top:62%;background:#FFE500;"></span>
          </div>
        </div>
      `;

    case 'partial-keyframes':
      return html`
        <div class="pv-canvas gap-3">
          <div class="pv-tile pv-fade-1" style="background:#FFE500;color:#111;">1.0</div>
          <div class="pv-tile pv-fade-2" style="background:#FFE500;color:#111;">0.6</div>
          <div class="pv-tile pv-fade-3" style="background:#FFE500;color:#111;">0.3</div>
        </div>
      `;

    case 'transform-vs-layout':
      return html`
        <div class="pv-canvas flex-col gap-3 px-6">
          <div class="w-full h-6 border border-white/25 bg-black/35 relative flex items-center px-1">
            <span class="w-4 h-4 rounded-full bg-[#FF6B2B] border border-black pv-step-slide"></span>
          </div>
          <div class="w-full h-6 border border-white/25 bg-black/35 relative flex items-center px-1">
            <span class="w-4 h-4 rounded-full bg-[#00E676] border border-black pv-smooth-slide"></span>
          </div>
        </div>
      `;

    case 'timing-bezier-curves':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 180 96" class="w-44 h-24 overflow-visible">
            <rect x="24" y="16" width="132" height="64" fill="none" stroke="rgba(255,255,255,0.2)" stroke-dasharray="3 3"/>
            <line x1="24" y1="80" x2="68" y2="-10" stroke="#00E5FF" stroke-width="1.5" stroke-dasharray="3 2"/>
            <line x1="156" y1="16" x2="108" y2="16" stroke="#FF3D8B" stroke-width="1.5" stroke-dasharray="3 2"/>
            <path d="M 24 80 C 68 -10, 108 16, 156 16" fill="none" stroke="#FFE500" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="68" cy="-10" r="4.5" fill="#00E5FF" stroke="#111" stroke-width="1.5"/>
            <circle cx="108" cy="16" r="4.5" fill="#FF3D8B" stroke="#111" stroke-width="1.5"/>
            <rect x="24" y="84" width="14" height="8" fill="#FF3D8B" stroke="#111" class="pv-overshoot-slide"/>
          </svg>
        </div>
      `;

    case 'dynamic-keyframes':
      return html`
        <div class="pv-canvas flex-col gap-2">
          <div class="w-4 h-4 rounded-full bg-[#FFE500] border border-black pv-swing" style="--amp:18px;"></div>
          <div class="w-4 h-4 rounded-full bg-[#00E5FF] border border-black pv-swing" style="--amp:34px;"></div>
          <div class="w-4 h-4 rounded-full bg-[#FF3D8B] border border-black pv-swing" style="--amp:52px;"></div>
        </div>
      `;

    case 'polar-coordinates':
      return html`
        <div class="pv-canvas">
          <svg viewBox="-60 -60 120 120" class="w-28 h-28 overflow-visible">
            <circle cx="0" cy="0" r="40" fill="none" stroke="rgba(0,229,255,0.35)" stroke-dasharray="4 4"/>
            <circle cx="0" cy="0" r="5" fill="#FF3D8B"/>
            <g class="pv-polar-burst">
              <circle cx="40" cy="0" r="5" fill="#FFE500" stroke="#111" stroke-width="1.5"/>
              <circle cx="28" cy="28" r="5" fill="#00E5FF" stroke="#111" stroke-width="1.5"/>
              <circle cx="0" cy="40" r="5" fill="#FF3D8B" stroke="#111" stroke-width="1.5"/>
              <circle cx="-28" cy="28" r="5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
              <circle cx="-40" cy="0" r="5" fill="#FFE500" stroke="#111" stroke-width="1.5"/>
              <circle cx="-28" cy="-28" r="5" fill="#00E5FF" stroke="#111" stroke-width="1.5"/>
              <circle cx="0" cy="-40" r="5" fill="#FF3D8B" stroke="#111" stroke-width="1.5"/>
              <circle cx="28" cy="-28" r="5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
            </g>
          </svg>
        </div>
      `;

    case 'distribution-normalize':
      return html`
        <div class="pv-canvas">
          <svg viewBox="-60 -60 120 120" class="w-28 h-28">
            <circle cx="0" cy="0" r="38" fill="none" stroke="rgba(255,255,255,0.22)" stroke-dasharray="3 3"/>
            <g class="pv-slow-spin" style="transform-origin:0 0;">
              <circle cx="38" cy="0" r="5.5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
              <circle cx="19" cy="33" r="5.5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
              <circle cx="-19" cy="33" r="5.5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
              <circle cx="-38" cy="0" r="5.5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
              <circle cx="-19" cy="-33" r="5.5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
              <circle cx="19" cy="-33" r="5.5" fill="#00E676" stroke="#111" stroke-width="1.5"/>
            </g>
          </svg>
        </div>
      `;

    case 'motion-accessibility':
      return html`
        <div class="pv-canvas">
          <div class="pv-chip pv-gentle-glow" style="background:#00E676;color:#111;">
            ✦ REDUCED SAFE
          </div>
        </div>
      `;

    case 'juice-accessories':
      return html`
        <div class="pv-canvas">
          <span class="pv-ring-pulse"></span>
          <span class="text-4xl text-[#FF3D8B] pv-heart-beat select-none">♥</span>
        </div>
      `;

    case 'color-shifting':
      return html`
        <div class="pv-canvas gap-2.5">
          <span class="w-7 h-7 rounded-full border-2 border-black pv-hue-cycle" style="background:#FF3D8B;"></span>
          <span class="w-9 h-9 rounded-full border-2 border-black pv-hue-cycle" style="background:#FFE500;animation-delay:-0.8s;"></span>
          <span class="w-7 h-7 rounded-full border-2 border-black pv-hue-cycle" style="background:#00E5FF;animation-delay:-1.6s;"></span>
        </div>
      `;

    case 'ultimate-like-button':
      return html`
        <div class="pv-canvas">
          <span class="pv-ring-pulse"></span>
          <div class="pv-dot pv-pop-a" style="--px:-52px;--py:-24px;background:#FFE500;"></div>
          <div class="pv-dot pv-pop-b" style="--px:54px;--py:-20px;background:#00E5FF;"></div>
          <div class="pv-dot pv-pop-a" style="--px:-44px;--py:28px;background:#00E676;"></div>
          <div class="pv-dot pv-pop-b" style="--px:46px;--py:26px;background:#FFE500;"></div>
          <div class="pv-chip pv-heart-beat" style="background:#FF3D8B;color:#fff;">♥ LIKE 99</div>
        </div>
      `;

    case 'svg-primitives-gotchas':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 110 110" class="w-24 h-24 overflow-visible">
            <line x1="55" y1="-4" x2="55" y2="8" stroke="#00E5FF" stroke-width="5" stroke-linecap="round"/>
            <line x1="106" y1="22" x2="116" y2="14" stroke="#FF3D8B" stroke-width="5" stroke-linecap="round"/>
            <line x1="4" y1="22" x2="-6" y2="14" stroke="#00E676" stroke-width="5" stroke-linecap="round"/>
            <circle cx="55" cy="55" r="40" fill="#FFE500" stroke="#111" stroke-width="4.5"/>
            <circle cx="42" cy="46" r="5" fill="#111"/>
            <circle cx="68" cy="46" r="5" fill="#111"/>
            <path d="M 38 66 Q 55 82 72 66" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round"/>
          </svg>
        </div>
      `;

    case 'outlined-text-paint-order':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 180 80" class="w-44 h-20 overflow-visible">
            <text x="90" y="54" text-anchor="middle" font-size="48" font-weight="800"
                  fill="#FFE500" stroke="#FF3D8B" stroke-width="9" stroke-linejoin="round"
                  style="paint-order:stroke fill;" class="pv-stroke-pulse">
              Aa!
            </text>
          </svg>
        </div>
      `;

    case 'viewbox-aspect-ratio':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 180 96" class="w-44 h-24">
            <rect x="24" y="14" width="132" height="68" fill="#1E233A" stroke="rgba(255,255,255,0.25)"/>
            <circle cx="90" cy="48" r="22" fill="#FF3D8B" stroke="#111" stroke-width="3"/>
            <rect x="44" y="22" width="92" height="52" fill="none" stroke="#FFE500" stroke-width="2.5" stroke-dasharray="5 3" class="pv-zoom-frame"/>
          </svg>
        </div>
      `;

    case 'non-scaling-stroke':
      return html`
        <div class="pv-canvas">
          <div class="border-2 border-[#FFE500] bg-black/30 p-2 pv-squish-box">
            <svg viewBox="0 0 160 60" preserveAspectRatio="none" class="w-full h-14 overflow-visible">
              <path d="M 6 48 C 44 4, 88 54, 154 12" fill="none" stroke="#00E5FF" stroke-width="4.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
            </svg>
          </div>
        </div>
      `;

    case 'svg-path-arcs':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 180 100" class="w-44 h-24">
            <path d="M 48 56 A 42 28 0 1 0 132 56" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M 48 56 A 42 28 0 1 1 132 56" fill="none" stroke="#FF3D8B" stroke-width="5" stroke-linecap="round" class="pv-self-draw" pathLength="1"/>
            <circle cx="48" cy="56" r="5" fill="#FFE500" stroke="#111" stroke-width="1.5"/>
            <circle cx="132" cy="56" r="5" fill="#00E5FF" stroke="#111" stroke-width="1.5"/>
          </svg>
        </div>
      `;

    case 'svg-motion-animations':
      return html`
        <div class="pv-canvas gap-5">
          <svg viewBox="0 0 36 36" class="w-11 h-11">
            <line x1="6" y1="10" x2="30" y2="10" stroke="#FFE500" stroke-width="4" stroke-linecap="round" class="pv-menu-top"/>
            <line x1="6" y1="18" x2="30" y2="18" stroke="#00E5FF" stroke-width="4" stroke-linecap="round" class="pv-menu-mid"/>
            <line x1="6" y1="26" x2="30" y2="26" stroke="#FF3D8B" stroke-width="4" stroke-linecap="round" class="pv-menu-bot"/>
          </svg>
          <svg viewBox="0 0 36 36" class="w-11 h-11">
            <rect x="8" y="8" width="20" height="20" rx="10" fill="#00E676" stroke="#111" stroke-width="2.5" class="pv-morph-rec"/>
          </svg>
        </div>
      `;

    case 'reusable-path-data':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 180 100" class="w-44 h-24 overflow-visible" fill="none">
            <path d="M 24 82 A 66 66 0 0 1 156 82" stroke="rgba(255,255,255,0.14)" stroke-width="9" stroke-linecap="round"/>
            <path d="M 24 82 A 66 66 0 0 1 156 82" stroke="#FF3D8B" stroke-width="8" stroke-linecap="round" stroke-dasharray="55 170" class="pv-dash-flow"/>
            <path d="M 24 82 A 66 66 0 0 1 156 82" stroke="#FFE500" stroke-width="8" stroke-linecap="round" stroke-dasharray="40 185" class="pv-dash-flow" style="animation-duration:2.6s;"/>
            <path d="M 24 82 A 66 66 0 0 1 156 82" stroke="#00E5FF" stroke-width="8" stroke-linecap="round" stroke-dasharray="45 180" class="pv-dash-flow" style="animation-duration:3.4s;"/>
          </svg>
        </div>
      `;

    case 'self-drawing-trick':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 190 96" class="w-44 h-24 overflow-visible" fill="none">
            <path d="M 14 74 C 42 12, 74 16, 86 52 C 98 84, 122 14, 146 46 C 160 68, 170 42, 180 20"
                  stroke="rgba(255,255,255,0.16)" stroke-width="7" stroke-linecap="round"/>
            <path d="M 14 74 C 42 12, 74 16, 86 52 C 98 84, 122 14, 146 46 C 160 68, 170 42, 180 20"
                  stroke="#FFE500" stroke-width="7" stroke-linecap="round" pathLength="1" class="pv-self-draw"/>
          </svg>
        </div>
      `;

    case 'spring-physics-intuition':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 180 86" class="w-44 h-20 overflow-visible" fill="none">
            <path d="M 12 43 L 24 31 L 36 55 L 48 31 L 60 55 L 72 31 L 84 55 L 96 43"
                  stroke="#00E5FF" stroke-width="3" stroke-linejoin="round" class="pv-coil-stretch"/>
            <rect x="94" y="25" width="34" height="34" fill="#FFE500" stroke="#111" stroke-width="3" class="pv-spring-mass"/>
          </svg>
        </div>
      `;

    case 'css-linear-springs':
      return html`
        <div class="pv-canvas overflow-hidden">
          <div class="pv-chip pv-toast-pop" style="background:#00E676;color:#111;">✓ linear() Toast</div>
        </div>
      `;

    case 'svg-transforms-origin':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 140 100" class="w-36 h-24 overflow-visible">
            <g class="pv-fillbox-spin" style="transform-box:fill-box;transform-origin:center;">
              <rect x="46" y="26" width="48" height="48" rx="4" fill="#00E5FF" stroke="#111" stroke-width="3"/>
              <path d="M 70 34 L 84 64 L 56 64 Z" fill="#FF3D8B" stroke="#111" stroke-width="2"/>
            </g>
            <circle cx="70" cy="50" r="5" fill="#FFE500" stroke="#111" stroke-width="1.5"/>
          </svg>
        </div>
      `;

    case 'svg-masks-gotchas':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 120 110" class="w-24 h-24">
            <defs>
              <mask id="pv-heart-m">
                <rect x="0" y="0" width="120" height="110" fill="white" class="pv-mask-fill"/>
              </mask>
            </defs>
            <path d="M60 98 C20 72 10 44 18 26 C26 8 48 10 60 28 C72 10 94 8 102 26 C110 44 100 72 60 98 Z"
                  fill="#23283D" stroke="#FAF7EE" stroke-width="4.5"/>
            <path d="M60 98 C20 72 10 44 18 26 C26 8 48 10 60 28 C72 10 94 8 102 26 C110 44 100 72 60 98 Z"
                  fill="#FF3D8B" mask="url(#pv-heart-m)"/>
          </svg>
        </div>
      `;

    case 'animation-categories':
      return html`
        <div class="pv-canvas">
          <div class="grid grid-cols-2 gap-2">
            <span class="w-10 h-7 border-2 border-black bg-[#FFE500] pv-press-sim"></span>
            <span class="w-10 h-7 border-2 border-black bg-[#00E5FF] pv-slide-tiny"></span>
            <span class="w-10 h-7 border-2 border-black bg-[#FF3D8B] pv-gentle-glow"></span>
            <span class="w-10 h-7 border-2 border-black bg-[#00E676] pv-heart-beat"></span>
          </div>
        </div>
      `;

    case 'button-scaling-trick':
      return html`
        <div class="pv-canvas">
          <div class="relative px-6 py-2.5">
            <span class="absolute border-2 border-black bg-[#FFE500] pv-bg-grow" style="inset:0;"></span>
            <span class="relative z-10 font-mono text-xs font-bold text-[#111]">CRISP TEXT</span>
          </div>
        </div>
      `;

    case 'boops':
      return html`
        <div class="pv-canvas gap-5">
          <span class="w-12 h-12 border-2 border-black bg-[#FFE500] text-[#111] flex items-center justify-center text-2xl pv-boop-loop">★</span>
          <span class="w-12 h-12 border-2 border-black bg-[#00E5FF] text-[#111] flex items-center justify-center text-2xl pv-boop-hop">↑</span>
        </div>
      `;

    case 'squash-and-stretch':
      return html`
        <div class="pv-canvas flex-col justify-end pb-4">
          <div class="w-10 h-10 rounded-full bg-[#FF3D8B] border-2 border-black pv-squash-ball"></div>
          <div class="w-24 h-1 bg-white/55"></div>
        </div>
      `;

    case 'asymmetrical-animations':
      return html`
        <div class="pv-canvas gap-1.5">
          <span class="w-8 h-8 border-2 border-white/40 pv-asym-1"></span>
          <span class="w-8 h-8 border-2 border-white/40 pv-asym-2"></span>
          <span class="w-8 h-8 border-2 border-white/40 pv-asym-3"></span>
          <span class="w-8 h-8 border-2 border-white/40 pv-asym-4"></span>
        </div>
      `;

    case 'action-driven-animations':
      return html`
        <div class="pv-canvas gap-4">
          <div class="pv-chip pv-confirm-up" style="background:#00E676;color:#111;">↑ OK</div>
          <div class="pv-chip pv-cancel-down" style="background:#FFFDF5;color:#111;">↓ NO</div>
        </div>
      `;

    case 'nested-transforms':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 110 110" class="w-24 h-24 overflow-visible">
            <g class="pv-bomb-body" style="transform-box:fill-box;transform-origin:50% 88%;">
              <circle cx="50" cy="68" r="26" fill="#11131D" stroke="#FAF7EE" stroke-width="3.5"/>
              <rect x="42" y="36" width="16" height="9" fill="#6B728E" stroke="#FAF7EE" stroke-width="2.5"/>
              <g class="pv-bomb-fuse" style="transform-box:fill-box;transform-origin:10% 95%;">
                <path d="M 50 36 C 52 20, 64 16, 78 22" fill="none" stroke="#FFE500" stroke-width="5" stroke-linecap="round"/>
                <circle cx="80" cy="22" r="6" fill="#FF3D8B"/>
              </g>
            </g>
          </svg>
        </div>
      `;

    case 'staggered-animations':
      return html`
        <div class="pv-canvas flex-col gap-1.5 px-8">
          <div class="w-full h-3.5 bg-[#FFE500] border border-black pv-stag-bar" style="--si:0;"></div>
          <div class="w-full h-3.5 bg-[#00E5FF] border border-black pv-stag-bar" style="--si:1;"></div>
          <div class="w-full h-3.5 bg-[#FF3D8B] border border-black pv-stag-bar" style="--si:2;"></div>
          <div class="w-full h-3.5 bg-[#00E676] border border-black pv-stag-bar" style="--si:3;"></div>
        </div>
      `;

    case 'personalized-animations':
      return html`
        <div class="pv-canvas flex-col gap-2 px-7">
          <div class="flex justify-between w-full font-mono text-[10px] text-white/75">
            <span>1st: 800ms</span>
            <span class="text-[#00E676]">8th: 120ms</span>
          </div>
          <div class="w-full h-4 border-2 border-white/40 bg-black/40 overflow-hidden">
            <div class="h-full bg-[#00E676] pv-speed-bar"></div>
          </div>
        </div>
      `;

    case 'sound-design-tips':
      return html`
        <div class="pv-canvas items-end pb-5 gap-2">
          <span class="w-3.5 bg-[#FFE500] border border-black pv-eq" style="--d:0s;"></span>
          <span class="w-3.5 bg-[#00E5FF] border border-black pv-eq" style="--d:-0.25s;"></span>
          <span class="w-3.5 bg-[#FF3D8B] border border-black pv-eq" style="--d:-0.5s;"></span>
          <span class="w-3.5 bg-[#00E676] border border-black pv-eq" style="--d:-0.15s;"></span>
          <span class="w-3.5 bg-[#A77BFF] border border-black pv-eq" style="--d:-0.4s;"></span>
        </div>
      `;

    // Arcade tool thumbnails
    case 'arcade:curve':
      return renderTrickPreview('timing-bezier-curves');
    case 'arcade:pathstepper':
      return html`
        <div class="pv-canvas">
          <svg viewBox="0 0 120 100" class="w-32 h-24 overflow-visible" fill="none">
            <path d="M 60 88 C 20 64 12 40 20 24 C 28 8 48 10 60 28 C 72 10 92 8 100 24 C 108 40 100 64 60 88 Z"
                  stroke="rgba(255,255,255,0.2)" stroke-width="3" stroke-dasharray="4 4"/>
            <path d="M 60 88 C 20 64 12 40 20 24 C 28 8 48 10 60 28" stroke="#00E5FF" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="28" cy="8" r="4.5" fill="#FFE500" stroke="#111"/>
            <circle cx="60" cy="28" r="5" fill="#FF3D8B" stroke="#111"/>
          </svg>
        </div>
      `;
    case 'arcade:spring-baker':
      return renderTrickPreview('spring-physics-intuition');
    case 'arcade:chaos-lab':
      return renderTrickPreview('ultimate-like-button');
    case 'arcade:swoop-builder':
      return html`
        <div class="pv-canvas p-0 overflow-hidden">
          <svg viewBox="0 0 200 100" preserveAspectRatio="none" class="w-full h-full">
            <rect width="200" height="100" fill="#2E4BFF"/>
            <path d="M 0 62 C 60 15, 135 92, 200 34 L 200 100 L 0 100 Z" fill="#FFE500"/>
            <path d="M 0 62 C 60 15, 135 92, 200 34" fill="none" stroke="#111" stroke-width="3.5"/>
          </svg>
        </div>
      `;

    default:
      return html`<div class="pv-canvas"><span class="text-2xl">✦</span></div>`;
  }
}
