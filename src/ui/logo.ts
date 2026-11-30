import { html, type TemplateResult } from 'lit-html';

/**
 * Interactive Warm-Whimsy Juicebox SVG mark with nested transform groups:
 * hovering the parent `.jb-logo-trigger` boops the carton while the straw wiggles
 * with delayed follow-through and the center sparkle pops.
 */
export function renderJuiceboxLogo(size = 36): TemplateResult {
  return html`
    <svg
      viewBox="0 0 64 64"
      width=${size}
      height=${size}
      fill="none"
      class="jb-logo-svg overflow-visible shrink-0"
      style="filter: drop-shadow(0 3px 6px rgba(92, 54, 28, 0.18));"
      aria-hidden="true"
    >
      <g class="jb-carton">
        <!-- Nested straw with independent origin for follow-through wiggle -->
        <g class="jb-straw">
          <path
            d="M 34 19 L 38 7 L 53 6"
            stroke="#241E2E"
            stroke-width="7.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M 34 19 L 38 7 L 53 6"
            stroke="#FB7185"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </g>
        <!-- Top lid -->
        <polygon
          points="11,22 18,16 48,16 41,22"
          fill="#34D399"
          stroke="#241E2E"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <ellipse cx="34" cy="19" rx="3.2" ry="1.5" fill="#241E2E" />
        <!-- Right 3D side panel -->
        <polygon
          points="41,22 48,16 48,50 41,56"
          fill="#38BDF8"
          stroke="#241E2E"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <!-- Main front carton -->
        <rect
          x="11"
          y="22"
          width="30"
          height="34"
          rx="4"
          fill="#FBBF24"
          stroke="#241E2E"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <!-- Soft label -->
        <rect
          x="15.5"
          y="29"
          width="21"
          height="20"
          rx="4"
          fill="#FFFDF8"
          stroke="#241E2E"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
        <!-- Center sparkle -->
        <path
          class="jb-spark"
          d="M 26 32.5 L 28.1 36.9 L 32.5 39 L 28.1 41.1 L 26 45.5 L 23.9 41.1 L 19.5 39 L 23.9 36.9 Z"
          fill="#F43F5E"
        />
      </g>
    </svg>
  `;
}
