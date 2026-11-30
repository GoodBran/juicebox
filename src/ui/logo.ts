import { html, type TemplateResult } from 'lit-html';

/**
 * Interactive Neo-Brutalist Juicebox SVG mark with nested transform groups:
 * hovering the parent `.jb-logo-trigger` boops the carton while the straw wiggles
 * with delayed follow-through and the center sparkle pops.
 */
export function renderJuiceboxLogo(size = 38): TemplateResult {
  return html`
    <svg
      viewBox="0 0 64 64"
      width=${size}
      height=${size}
      fill="none"
      class="jb-logo-svg overflow-visible shrink-0"
      aria-hidden="true"
    >
      <g class="jb-carton">
        <!-- Offset shadow -->
        <path d="M 15 24 L 46 24 L 51 19 L 51 54 L 45 60 L 15 60 Z" fill="#111111" />
        <!-- Nested straw with independent origin for follow-through wiggle -->
        <g class="jb-straw">
          <path
            d="M 34 19 L 38 7 L 53 6"
            stroke="#111111"
            stroke-width="9"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M 34 19 L 38 7 L 53 6"
            stroke="#FF3D8B"
            stroke-width="4.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </g>
        <!-- Top lid -->
        <polygon
          points="10,21 17,15 47,15 40,21"
          fill="#00E676"
          stroke="#111111"
          stroke-width="3.4"
          stroke-linejoin="round"
        />
        <ellipse cx="34" cy="18" rx="3.4" ry="1.6" fill="#111111" />
        <!-- Right 3D side panel -->
        <polygon
          points="40,21 47,15 47,50 40,56"
          fill="#00E5FF"
          stroke="#111111"
          stroke-width="3.4"
          stroke-linejoin="round"
        />
        <!-- Main front carton -->
        <rect
          x="10"
          y="21"
          width="30"
          height="35"
          fill="#FFE500"
          stroke="#111111"
          stroke-width="3.4"
          stroke-linejoin="round"
        />
        <!-- Label -->
        <rect
          x="14.5"
          y="28.5"
          width="21"
          height="20"
          fill="#FFFDF4"
          stroke="#111111"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <!-- Center sparkle -->
        <path
          class="jb-spark"
          d="M 25 32 L 27.1 36.4 L 31.5 38.5 L 27.1 40.6 L 25 45 L 22.9 40.6 L 18.5 38.5 L 22.9 36.4 Z"
          fill="#FF3D8B"
          stroke="#111111"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
      </g>
    </svg>
  `;
}
