import type { HowItWorksGuide } from '../core/types';

export const HOW_IT_WORKS: Record<string, HowItWorksGuide> = {
  'particle-lifecycle': {
    ideaHeadline: 'Every spawned DOM node is a debt — pay it off the instant its motion finishes.',
    ideaBody:
      'Procedural particle bursts are just ordinary DOM elements created on demand. Because CSS animations only change how a node looks—never whether it exists—an element left at `opacity: 0` still occupies memory, style-recalculation budgets, and hit-test trees. Treating each particle as a self-cleaning lifecycle turns an unbounded leak into a flat, constant-cost effect.',
    techniqueTitle: 'Event-Driven Teardown with Reduced-Motion Guard',
    formula: 'spawn → animate → animationend → el.remove()',
    steps: [
      {
        label: 'Spawn as a detached node',
        detail:
          'Create the element (`document.createElement`), apply inline coordinates/variables, set `pointer-events: none` so it never intercepts clicks, and append it to a positioned host.',
      },
      {
        label: 'Bind teardown to the animation clock',
        detail:
          'Attach `el.addEventListener("animationend", () => el.remove(), { once: true })` (or `anim.onfinish` for Web Animations API) so cleanup matches the exact end of the CSS duration—even when slow-mo or media queries change timing.',
      },
      {
        label: 'Guard the zero-animation edge case',
        detail:
          'Check `el.getAnimations().length === 0` right after appending. If `prefers-reduced-motion` suppresses the CSS `@keyframes`, `animationend` will never fire—so fall back to a short `setTimeout` cleanup.',
      },
    ],
    illustrationCaption:
      'Without cleanup, every burst permanently steps the DOM node count upward. Binding `.remove()` to `animationend` (with a fallback branch when no animation runs) keeps the live node count pinned in a bounded sawtooth.',
    pitfalls: [
      'Using `forwards` fill-mode makes forgotten particles invisible at `opacity: 0`, hiding a memory leak until the page slows down.',
      'Never hardcode a separate `setTimeout` duration that can drift from your CSS `animation-duration`—let the animation event be the single source of truth.',
    ],
  },

  'containment-strategies': {
    ideaHeadline: 'CSS positions elements by their top-left corner, not their center.',
    ideaBody:
      'When you scatter particles across `left: 0%..100%` and `top: 0%..100%`, a 20px particle placed at `100%` starts at the right edge and spills 20px past the container. That asymmetry creates ugly right/bottom clipping or triggers unwanted scrollbars. Fixing containment means accounting for the particle’s own dimensions before it paints.',
    techniqueTitle: 'Inset Math vs. Center-Anchor Translation',
    formula: 'x ∈ [r, width − r]  or  translate(-50%, -50%)',
    steps: [
      {
        label: 'Understand the anchor point',
        detail:
          'By default, `left: X; top: Y` places the element’s `(0, 0)` top-left pixel at `(X, Y)`. The element’s width and height extend exclusively right and down.',
      },
      {
        label: 'Center the anchor with transform',
        detail:
          'Applying `transform: translate(-50%, -50%)` shifts the element’s own midpoint onto `(X, Y)`. Now `50%` is dead center, and any overhang is perfectly symmetric on all four sides.',
      },
      {
        label: 'Clamp coordinates inside a safe inner box',
        detail:
          'To guarantee zero overhang on any edge, map random positions into `[size/2, container - size/2]` (or CSS `calc(var(--p) * (100% - var(--size)))`) instead of raw `0%..100%`.',
      },
    ],
    illustrationCaption:
      'A particle anchored at `left: 100%; top: 100%` hangs completely outside the container’s bottom-right corner. Centering its anchor or clamping inside an inset margin keeps every pixel inside bounds.',
    pitfalls: [
      'Avoid slapping `overflow: hidden` on interactive buttons just to hide overflowing particles—it also clips focus outlines and intentional bursts.',
      'Remember that `translate(-50%, -50%)` uses the element’s own size as its percentage reference, whereas `left`/`top` percentages reference the containing block.',
    ],
  },

  'partial-keyframes': {
    ideaHeadline: 'Omit `from` so CSS splices smoothly from wherever the element already is.',
    ideaBody:
      'A classic keyframe mistake is writing both `from { ... }` and `to { ... }` on every animation. When you specify `from`, the browser violently snaps the element to that hardcoded starting state on frame 1—even if the element is mid-transition or starts at a custom inline value. Leaving `from` out lets the browser synthesize the start state dynamically from the element’s current computed style.',
    techniqueTitle: 'Implicit Start-State Synthesis in `@keyframes`',
    formula: '@keyframes settle { to { opacity: 0; transform: scale(1); } }',
    steps: [
      {
        label: 'Set the starting state on the element itself',
        detail:
          'Give each element its own starting style via base CSS or inline styles (for example, each particle starts at a different initial `scale` or `opacity`).',
      },
      {
        label: 'Declare only the destination keyframe (`to`)',
        detail:
          'Write `@keyframes fadeOut { to { opacity: 0; } }`. The CSS Animations spec automatically constructs the `0%` frame from each element’s underlying computed value.',
      },
      {
        label: 'Share one keyframe across heterogeneous elements',
        detail:
          'Because the start point isn’t baked into `@keyframes`, dozens of elements with completely different starting states can all run the exact same animation cleanly without jumping.',
      },
    ],
    illustrationCaption:
      'When an element starts at `40%`, a full `from { 0% } to { 100% }` rule teleports it backward before moving forward. A partial keyframe omitting `from` interpolates seamlessly straight from `40% → 100%`.',
    pitfalls: [
      'The same rule works in reverse: omitting `to` animates from a temporary impulse back to the element’s resting CSS state.',
      'Make sure the underlying property has a valid animatable computed value (not `auto`), otherwise interpolation will still snap.',
    ],
  },

  'transform-vs-layout': {
    ideaHeadline: 'Layout properties force the browser to rebuild the page every frame; `transform` lives on the GPU.',
    ideaBody:
      'Animating `left`, `top`, `width`, or `margin` tells the browser geometry has changed, forcing it to recalculate layout (reflow) and repaint pixels on the CPU main thread—often snapping coordinates to whole integer pixels so slow motion visibly judders. Animating `transform` leaves layout untouched and moves an already-rasterized texture on the GPU compositor with sub-pixel precision.',
    techniqueTitle: 'Compositor-Only Motion via `transform` & `opacity`',
    formula: 'left/top → Layout → Paint → Composite  |  transform → Composite',
    steps: [
      {
        label: 'Separate layout placement from motion',
        detail:
          'Position the element once in its resting spot using normal flow or `left`/`top`, then perform *all* animated displacement with `transform: translate3d(x, y, 0)` (or `translate`).',
      },
      {
        label: 'Bypass Layout and Paint stages',
        detail:
          'During a `transform` animation, the browser promotes the element to a compositor layer and only updates its 4×4 matrix on the GPU—staying locked at 60–120fps even under heavy JS load.',
      },
      {
        label: 'Gain free sub-pixel anti-aliasing',
        detail:
          'Unlike `left`/`top` which round to discrete CSS pixels on many engines, `transform` interpolates fractional pixels (`12.37px`) smoothly—dramatically visible at 0.2× slow-mo.',
      },
    ],
    illustrationCaption:
      'Every frame of a `left`/`top` animation marches through the entire Layout → Paint → Composite pipeline on the CPU. `transform` short-circuits directly to the GPU Composite layer.',
    pitfalls: [
      'Do not spray `will-change: transform` on hundreds of static elements—each promoted layer consumes GPU texture memory. Let active animations promote on demand.',
      'Individual CSS transform properties (`translate`, `rotate`, `scale`) also run on the compositor and let you animate axes independently.',
    ],
  },

  'timing-bezier-curves': {
    ideaHeadline: 'The slope of a Bézier curve IS the speed of your animation.',
    ideaBody:
      'Linear motion looks robotic because real objects have mass—they accelerate, cruise, and decelerate. A CSS `cubic-bezier(x1, y1, x2, y2)` maps elapsed time (X-axis, `0→1`) to animation progress (Y-axis, `0→1`) using two control handles. Steep slope means fast motion; flat slope means resting; pushing `y1` or `y2` past `[0, 1]` creates playful anticipation or overshoot.',
    techniqueTitle: 'Parametric Cubic Bézier Easing & Overshoot Handles',
    formula: 'B(t) = 3(1−t)²t·P₁ + 3(1−t)t²·P₂ + t³·P₃',
    steps: [
      {
        label: 'Read slope as instantaneous velocity',
        detail:
          'Where the curve rises sharply, the element moves fast. `ease-out` starts steep and flattens (`cubic-bezier(0.16, 1, 0.3, 1)`), making UI entrances feel snappy and responsive.',
      },
      {
        label: 'Match curve shape to intent',
        detail:
          'Use `ease-out` for elements entering (fast reaction, gentle landing), `ease-in` for elements exiting, and `ease-in-out` for elements moving between two on-screen states.',
      },
      {
        label: 'Push Y handles outside 0..1 for elastic feel',
        detail:
          'X coordinates must stay in `[0, 1]` (time cannot flow backward), but Y is unconstrained: `y2 > 1` (e.g., `cubic-bezier(0.34, 1.56, 0.64, 1)`) overshoots the target and snaps back.',
      },
    ],
    illustrationCaption:
      'Handles `P₁(x₁, y₁)` and `P₂(x₂, y₂)` pull the curve like magnets. Lifting `P₂` above `y = 1` bends the path into the shaded overshoot zone before settling back to `(1, 1)`.',
    pitfalls: [
      'A single cubic Bézier can only overshoot once—it cannot produce multi-bounce harmonic oscillation. Use springs or CSS `linear()` when you need real bounce.',
      'Beware applying overshoot curves to properties like `opacity` or `color`, which clamp at `1` and flatten out the peak.',
    ],
  },

  'dynamic-keyframes': {
    ideaHeadline: 'Write ONE `@keyframes` blueprint in CSS and inject unique parameters per element.',
    ideaBody:
      'When 30 particles each need to fly to a different `(x, y)` coordinate and spin to a different angle, generating 30 unique `@keyframes` blocks in `<style>` tags thrashes the stylesheet parser. Because CSS custom properties inherit and resolve *inside* `@keyframes`, a single reusable keyframe rule can drive infinite unique trajectories.',
    techniqueTitle: 'CSS Custom-Property Parameterized Keyframes',
    formula: 'transform: translate(var(--x), var(--y)) rotate(var(--rot))',
    steps: [
      {
        label: 'Author one generic `@keyframes` rule',
        detail:
          'Reference custom properties like `var(--x, 0px)`, `var(--y, 0px)`, and `var(--end-scale, 1)` inside the `to` block of a single static `@keyframes` definition.',
      },
      {
        label: 'Stamp per-element variables from JavaScript',
        detail:
          'When spawning each node, call `el.style.setProperty("--x", `${x}px`)` and `el.style.setProperty("--y", `${y}px`)`—pure inline styles, zero stylesheet mutation.',
      },
      {
        label: 'Compose timing and easing via variables too',
        detail:
          'Pass `--dur` and `--delay` the exact same way (`animation: fly var(--dur) ease-out var(--delay) forwards`) so CSS owns the choreography while JS supplies the data.',
      },
    ],
    illustrationCaption:
      'One static `@keyframes` rule acts like a function signature: each spawned DOM element passes its own `--x`, `--y`, and `--rot` arguments via inline style.',
    pitfalls: [
      'Include the CSS unit (`px`, `deg`, `ms`) when setting the custom property—or multiply a unitless number via `calc(var(--x) * 1px)` inside CSS.',
      'Standard CSS variables aren’t interpolated directly between keyframes unless registered with `@property`, so place them inside animatable functions like `translate(var(--x), var(--y))`.',
    ],
  },

  'polar-coordinates': {
    ideaHeadline: 'Humans think in direction and distance—let trigonometry translate to `(x, y)`.',
    ideaBody:
      'Picking random `x` and `y` independently fills a rigid square box, so particles bunch into unnatural 45° corners that fly `√2` (1.41×) farther than the edges. Switching to polar coordinates—picking an **angle `θ`** and a **radius `r`**—produces organic circular explosions, directional cones, and smooth radial arcs effortlessly.',
    techniqueTitle: 'Polar-to-Cartesian Projection (`cos`, `sin`)',
    formula: 'x = cos(θ) · r,   y = sin(θ) · r   (θ in radians)',
    steps: [
      {
        label: 'Pick angle in degrees and distance in pixels',
        detail:
          'Choose a full ring (`0°..360°`) for bursts or a narrow wedge (`-120°..-60°`) for upward fountains, plus a radius `r` between `minDist` and `maxDist`.',
      },
      {
        label: 'Convert degrees to radians',
        detail:
          'JavaScript’s `Math.cos` and `Math.sin` expect radians, not degrees: multiply by `Math.PI / 180` (remember `360° = 2π rad`).',
      },
      {
        label: 'Project onto the X and Y axes',
        detail:
          '`cos(θ) * r` gives horizontal offset `x` (adjacent leg of the right triangle) and `sin(θ) * r` gives vertical offset `y` (opposite leg; positive Y points downward in CSS).',
      },
    ],
    illustrationCaption:
      'Random `(x, y)` spans a square where diagonals shoot 41% farther than cardinal edges. Polar coordinates trace a true circle of radius `r`, using the right triangle `(cos θ · r, sin θ · r)` to find pixel coordinates.',
    pitfalls: [
      'In screen coordinates, `+Y` points **downward**, so `90°` points straight down and `-90°` (or `270°`) points straight up.',
      'Forgetting to convert degrees to radians is the #1 trig bug—your burst will look erratic because `180` radians is ~28.6 full rotations!',
    ],
  },

  'distribution-normalize': {
    ideaHeadline: 'Pure randomness clumps; stratified buckets plus jitter *looks* random.',
    ideaBody:
      'When you sample 12 independent random angles from `0°..360°`, probability guarantees awkward gaps and dense clumps (the birthday paradox in action). To get an explosion that *feels* naturally organic yet balanced, divide the circle into equal slices using `normalize()`, then add a small random wobble inside each slice.',
    techniqueTitle: 'Linear Range Mapping (`normalize`) + Stratified Jitter',
    formula: 'angle(i) = normalize(i, 0, N, 0, 360) + random(−j, +j)',
    steps: [
      {
        label: 'Map loop index `i` onto the target domain',
        detail:
          '`normalize(val, oldMin, oldMax, newMin, newMax)` converts any value from one range into another: `(val - oldMin) / (oldMax - oldMin)` yields a `0..1` fraction, then scales to `[newMin, newMax]`.',
      },
      {
        label: 'Partition the circle into `N` equal wedges',
        detail:
          'Passing `i ∈ [0, N)` into `normalize(i, 0, N, 0, 360)` guarantees every particle claims its own evenly spaced angular slot around the ring.',
      },
      {
        label: 'Inject bounded jitter to break mechanical symmetry',
        detail:
          'Add `random(-halfWedge, +halfWedge)` (typically `±10°..18°`) plus slight radius variation. The burst stays balanced from every angle while never looking like a stiff wagon wheel.',
      },
    ],
    illustrationCaption:
      'Pure `Math.random()` clusters particles into busy zones and leaves bald gaps. Stratified normalization assigns each particle a reserved wedge, then nudges it with controlled `±jitter`.',
    pitfalls: [
      'Avoid mapping `[0, N]` inclusive on a circle—index `0` (`0°`) and index `N` (`360°`) overlap on the exact same ray! Use `i` from `0` to `N - 1` with upper bound `N`.',
      'Use `clampedNormalize()` whenever input values can stray outside `[oldMin, oldMax]` so output parameters never explode.',
    ],
  },

  'motion-accessibility': {
    ideaHeadline: 'Design the calm state first, then opt *into* spatial motion with `no-preference`.',
    ideaBody:
      'Most developers write animations globally and try to bolt on `@media (prefers-reduced-motion: reduce)` overrides at the end—inevitably forgetting a keyframe or breaking JS listeners. Flipping the default makes accessibility automatic: every component works clearly with gentle opacity/color feedback, and spatial movement only layers on when the user allows it.',
    techniqueTitle: 'Progressive Opt-In via `prefers-reduced-motion: no-preference`',
    formula: '@media (prefers-reduced-motion: no-preference) { ... }',
    steps: [
      {
        label: 'Author a crisp motion-free baseline',
        detail:
          'Keep instant state feedback, color shifts, and subtle opacity fades outside media queries—reduced motion means *reduced vestibular motion*, not zero visual feedback.',
      },
      {
        label: 'Gate spatial transforms inside `no-preference`',
        detail:
          'Wrap `translate`, `scale`, `rotate`, parallax, and continuous loops inside `@media (prefers-reduced-motion: no-preference)` so older or restricted setups fail safe.',
      },
      {
        label: 'Mirror the check in JavaScript',
        detail:
          'Query `window.matchMedia("(prefers-reduced-motion: reduce)").matches` before spawning physics loops or particle bursts, substituting an instant highlight or subtle cross-fade.',
      },
    ],
    illustrationCaption:
      'Opt-out CSS invites leaky animations whenever a selector is missed. Opt-in architecture puts safe clarity at the root and cleanly gates spatial motion in one media block.',
    pitfalls: [
      'Never remove essential feedback (like a button press or loading indicator) under reduced motion—replace sliding/bouncing with gentle opacity or color changes.',
      'Listen to `matchMedia.addEventListener("change", ...)` if you cache the flag so toggling OS accessibility settings updates live.',
    ],
  },

  'juice-accessories': {
    ideaHeadline: 'A single animation feels flat; 3–4 micro-events offset by 40ms feel alive.',
    ideaBody:
      'In game design, "juice" is the difference between a state changing and an interaction *resonating*. Instead of making one giant, loud effect, layer several small, secondary reactions—a tactile button dip, an expanding shockwave ring, a heart anticipation-and-swell, and radial sparks—staggered across ~500ms so the eye reads a cohesive cause-and-effect chain.',
    techniqueTitle: 'Layered Micro-Timeline Choreography',
    formula: 'T₀ Press → T+40ms Swell → T+60ms Ring → T+80ms Sparks',
    steps: [
      {
        label: 'Start with anticipation on the trigger itself',
        detail:
          'Give the clicked icon a brief 100ms squash (`scale(0.75)`) right on impact before springing outward (`scale(1.32) → 1`), creating physical weight.',
      },
      {
        label: 'Bridge the core to the particles with a shockwave ring',
        detail:
          'Animate a circular border growing in `scale` while thinning `border-width` from `8px → 1px` and fading out. This visually links the button click to the outward burst.',
      },
      {
        label: 'Offset particle flight by 40–80ms',
        detail:
          'Launching sparks slightly *after* the ring begins expanding turns a simultaneous pop into a readable chain reaction, especially striking in 0.2× slow-mo.',
      },
    ],
    illustrationCaption:
      'Overlapping short timelines—each lasting 120–550ms and offset by just 40–80ms—build a rich visual chord from simple primitives.',
    pitfalls: [
      'Keep total celebration duration under ~650ms so repeated clicks feel energetic rather than sluggish.',
      'Never block the user’s next click while accessories finish—mark rings and sparks `pointer-events: none`.',
    ],
  },

  'color-shifting': {
    ideaHeadline: 'Spin around the HSL wheel instead of cutting through RGB’s gray swamp.',
    ideaBody:
      'Picking random RGB channels produces muddy browns and low-contrast grays, and interpolating straight across RGB space washes saturation out in the middle. Working in **HSL** (fixing vibrant Saturation and Lightness while rotating Hue) or animating `filter: hue-rotate()` keeps every single frame luminous and harmonious.',
    techniqueTitle: 'Curated HSL Anchors + GPU `filter: hue-rotate()`',
    formula: 'hsl(H, 92%, 62%)  +  filter: hue-rotate(0deg → Δ°)',
    steps: [
      {
        label: 'Lock Saturation and Lightness to your palette',
        detail:
          'Start with a small curated palette of high-chroma HSL base colors (`S: 85–95%`, `L: 58–68%`) that already contrast cleanly against your stage background.',
      },
      {
        label: 'Rotate hue during flight with `filter: hue-rotate()`',
        detail:
          'Animating `filter: hue-rotate(0deg)` to `hue-rotate(120deg)` shifts each particle smoothly around the color wheel over its lifespan—giving bursts a shimmering, iridescent quality.',
      },
      {
        label: 'Keep hue shift proportional to energy',
        detail:
          'Use subtle shifts (`30°–50°`, e.g. gold → coral) for warm cohesion, or wide shifts (`120°–180°`) for celebratory rainbow bursts.',
      },
    ],
    illustrationCaption:
      'Linear RGB blending cuts straight across the washed-out center of the color wheel. Rotating Hue in HSL space hugs the outer circumference, preserving vivid saturation from start to finish.',
    pitfalls: [
      '`hue-rotate()` operates in approximate sRGB matrix space, so very saturated blues and yellows can shift slightly in perceived lightness—test on both light and dark backgrounds.',
      'Modern CSS `oklch()` offers even more perceptually uniform lightness across hues when you define static or JS-computed palettes.',
    ],
  },

  'ultimate-like-button': {
    ideaHeadline: 'Derive every animation parameter from one high-level "energy" knob.',
    ideaBody:
      'Complex interactive effects have dozens of numbers—particle count, max radius, lifespan, ring scale, hue rotation, and audio pitch. Tuning them individually creates brittle spaghetti. By wiring every parameter through `normalize()` from a single `0 → 100` intensity scalar, the entire choreography scales smoothly from subtle tap to full fireworks.',
    techniqueTitle: 'Unified Parameter Fan-Out Architecture',
    formula: 'param_k = normalize(chaos, 0, 100, min_k, max_k)',
    steps: [
      {
        label: 'Define one master intensity variable',
        detail:
          'Represent user energy (a slider, combo streak, or hold duration) as a single clean value in `[0, 100]`.',
      },
      {
        label: 'Fan out through `normalize()` mappings',
        detail:
          'Map that single value to particle count (`10 → 36`), blast radius (`70px → 150px`), hue rotation (`30° → 140°`), ring expansion (`1.8× → 3.0×`), and sound pitch (`0.85× → 1.35×`).',
      },
      {
        label: 'Compose all foundational tricks together',
        detail:
          'Layer stratified polar angles, center-anchored transforms, dynamic keyframes, heart anticipation, shockwave ring, reduced-motion fallback, and guaranteed `onfinish` cleanup into one cohesive widget.',
      },
    ],
    illustrationCaption:
      'One `Chaos (0–100%)` input branches through independent `normalize()` pipes to drive count, radius, color shift, ring scale, and audio pitch in lockstep.',
    pitfalls: [
      'Always cap particle count on the upper end (~35–45 DOM nodes per burst) so rapid spam-clicking stays silky at 60fps on mobile devices.',
      'Combine `clampedNormalize` with an interaction rate guard if users can trigger bursts via keyboard hold.',
    ],
  },

  'svg-primitives-gotchas': {
    ideaHeadline: 'SVG is a painter’s canvas, not an HTML box model.',
    ideaBody:
      'Developers coming from HTML hit four immediate surprises in SVG: `z-index` does nothing (later DOM nodes always paint over earlier ones), SVGs clip to their viewport (`overflow: hidden`) by default, colors use `fill`/`stroke` instead of `background`/`border`, and dynamic elements require `createElementNS` with the SVG XML namespace.',
    techniqueTitle: 'SVG Namespace, Presentational Attributes & Painter’s Order',
    formula: 'document.createElementNS("http://www.w3.org/2000/svg", tag)',
    steps: [
      {
        label: 'Control stacking via DOM order, not `z-index`',
        detail:
          'SVG uses strict painter’s algorithm: elements earlier in the markup paint first (back); elements later paint on top. To bring an SVG shape forward dynamically, call `svg.appendChild(shape)`.',
      },
      {
        label: 'Set `overflow: visible` for spring overshoots & glows',
        detail:
          'Browsers set `svg:not(:root) { overflow: hidden }` in UA stylesheets. Adding `overflow: visible` prevents bouncy strokes and drop shadows from getting sliced at the SVG edge.',
      },
      {
        label: 'Use `createElementNS` for procedural SVG nodes',
        detail:
          'Calling plain `document.createElement("circle")` creates an unknown HTML element that renders nothing. Always pass the `"http://www.w3.org/2000/svg"` namespace URI.',
      },
    ],
    illustrationCaption:
      'SVG paints strictly in DOM order (top-to-bottom in markup = back-to-front on screen) and clips anything outside its viewport unless `overflow: visible` is declared.',
    pitfalls: [
      'CSS properties override SVG presentational attributes (e.g. CSS `fill` beats `<circle fill="...">`), which is great for theming and hover states.',
      'SVG shapes have no box-model `margin` or `padding`—position them explicitly in the SVG coordinate system.',
    ],
  },

  'outlined-text-paint-order': {
    ideaHeadline: 'SVG strokes sit half-inside, half-outside the path — so thick strokes eat thin letters.',
    ideaBody:
      'Unlike CSS `border` (which sits cleanly outside a box), SVG strokes are always centered right on the vector contour. Because browsers paint `fill` first and `stroke` second by default, the inner 50% of a bold stroke covers the letterform’s fill and chokes readability. One CSS property—`paint-order: stroke fill`—flips the draw sequence so the fill cleanly covers the inner half.',
    techniqueTitle: 'Reversing Vector Draw Sequence with `paint-order`',
    formula: 'paint-order: stroke fill;   stroke-linejoin: round;',
    steps: [
      {
        label: 'Understand centered stroke geometry',
        detail:
          'A `10px` stroke renders `5px` outside the shape outline and `5px` *inside* the shape outline. You cannot make SVG strokes "outside-only" directly.',
      },
      {
        label: 'Paint stroke BEFORE fill',
        detail:
          'Setting `paint-order: stroke fill` tells the renderer to draw the full `10px` stroke first, then stamp the solid `fill` right on top—masking the inward `5px` and leaving a crisp `5px` outer outline.',
      },
      {
        label: 'Double your desired visual width & round joins',
        detail:
          'Because half the stroke is hidden beneath the fill, set `stroke-width` to `2×` the outer thickness you want, and add `stroke-linejoin: round` to prevent spiky miter needles on sharp letters like A, M, and W.',
      },
    ],
    illustrationCaption:
      'Magnified cross-section of a glyph edge: default `fill stroke` lets the inward half of the stroke chew into the letter. `paint-order: stroke fill` puts the solid fill on top so only the outer halo shows.',
    pitfalls: [
      'If your fill is semi-transparent, the hidden inner half of the stroke will bleed through—`paint-order` works best with opaque fills.',
      'Works on both SVG `<text>`/`<path>` AND standard HTML text paired with `-webkit-text-stroke`!',
    ],
  },

  'viewbox-aspect-ratio': {
    ideaHeadline: 'Think of `viewBox` as a camera lens cropping an infinite vector world.',
    ideaBody:
      'An SVG’s `width` and `height` set the physical pixel frame on screen, while `viewBox="minX minY w h"` defines *which rectangle of the infinite vector coordinate space* fills that frame. Shrinking `viewBox` width/height zooms the camera **in** (fewer vector units stretched across the same pixels); shifting `minX`/`minY` pans the camera across the scene without moving a single shape.',
    techniqueTitle: 'World-to-Viewport Projection & `preserveAspectRatio`',
    formula: 'viewBox="minX minY width height"  →  zoom = pxWidth / vbWidth',
    steps: [
      {
        label: 'Decouple internal math from screen size',
        detail:
          'Draw your icon on a tidy `0..100` coordinate grid inside `viewBox="0 0 100 100"`. Now scaling the `<svg>` to `24px` or `400px` in CSS requires zero math changes.',
      },
      {
        label: 'Zoom and pan by changing the camera frame',
        detail:
          'Narrowing `viewBox` from `0 0 200 200` to `50 50 100 100` crops to the middle quadrant and magnifies it 2×—with razor-sharp vector clarity at any zoom.',
      },
      {
        label: 'Control mismatched aspect ratios with `preserveAspectRatio`',
        detail:
          'Default `xMidYMid meet` letterboxes like `object-fit: contain`; `slice` crops like `cover`; `none` stretches freely (useful for full-bleed fluid dividers).',
      },
    ],
    illustrationCaption:
      'The shapes never move on the vector plane—shrinking and shifting the `viewBox` camera window crops a smaller slice and projects it across the full screen viewport.',
    pitfalls: [
      'Always define a `viewBox` on inline SVGs; without it, CSS `width`/`height` crops the SVG instead of scaling it.',
      'Animating `viewBox` directly triggers repaint each frame; for 60fps zoom/pan, prefer CSS `transform` on an inner `<g>` unless you specifically need crisp dynamic framing.',
    ],
  },

  'non-scaling-stroke': {
    ideaHeadline: 'Lock stroke width to screen pixels even when the vector canvas stretches.',
    ideaBody:
      'When you stretch a decorative SVG wave divider across a wide screen using `preserveAspectRatio="none"`, the browser scales the entire coordinate system non-uniformly—turning a sleek 3px vertical line into a chunky 14px horizontal smear. Adding `vector-effect="non-scaling-stroke"` decouples stroke rasterization from the coordinate transform so line thickness stays crisp and uniform at every viewport width.',
    techniqueTitle: 'Screen-Space Stroke Rasterization (`vector-effect`)',
    formula: '<path vector-effect="non-scaling-stroke" stroke-width="3" />',
    steps: [
      {
        label: 'Allow the path geometry to stretch fluidly',
        detail:
          'Put `preserveAspectRatio="none"` on a full-width `<svg>` (e.g. `width: 100%; height: 90px`) so the wave spans from edge to edge at any screen width.',
      },
      {
        label: 'Freeze stroke thickness in screen pixels',
        detail:
          'Add `vector-effect="non-scaling-stroke"` on the `<path>`. The browser transforms the centerline curve *first*, then strokes it at exact screen-space `stroke-width` pixels.',
      },
      {
        label: 'Combine with `overflow: visible` or slight inset',
        detail:
          'Because a screen-space `4px` stroke doesn’t shrink with the viewBox, pad the SVG’s top/bottom by a few units (or set `overflow: visible`) so crests don’t get shaved off.',
      },
    ],
    illustrationCaption:
      'Stretched 2.5× horizontally: a normal SVG stroke bloats asymmetrically on vertical segments, while `vector-effect: non-scaling-stroke` keeps every millimeter of the curve locked to uniform pixel thickness.',
    pitfalls: [
      '`vector-effect: non-scaling-stroke` also works under CSS `transform: scale()` on SVG elements—handy for resizable UI bounding boxes and map markers.',
      'Does not affect `fill` or `stroke-dasharray` scaling in all browsers identically, so test dashed strokes across Safari and Chrome.',
    ],
  },

  'svg-path-arcs': {
    ideaHeadline: 'An elliptical arc just asks: which of the two ellipses, and the short way or the long way?',
    ideaBody:
      'SVG’s `A` command looks terrifying (`A rx ry rot large sweep x y`), yet it models a simple geometric ambiguity: given a start point, an end point, and ellipse radii `(rx, ry)`, **two** different ellipses pass through both points, creating **four** possible arcs between them. The two binary flags (`large-arc` and `sweep`) simply pick which of those four paths you want.',
    techniqueTitle: 'The 7-Parameter Elliptical Arc Command',
    formula: 'A  rx ry  x-rot  large-arc(0|1)  sweep(0|1)  x y',
    steps: [
      {
        label: 'Anchor the start & end points',
        detail:
          'The pen’s current position (from a prior `M` or `L`) is `P₀`, and the final two numbers `(x, y)` are destination `P₁`. Radii `(rx, ry)` define the ellipse shape (equal for a circle).',
      },
      {
        label: 'Pick short route vs. long route (`large-arc-flag`)',
        detail:
          '`0` picks the shorter arc (`≤ 180°`); `1` wraps the long way around (`> 180°`). This single bit flips a small crescent into a Pac-Man wedge.',
      },
      {
        label: 'Pick clockwise vs. counter-clockwise (`sweep-flag`)',
        detail:
          '`1` sweeps clockwise (positive angle in screen coords) and `0` sweeps counter-clockwise. Flipping `sweep` mirrors the arc across the chord connecting `P₀` and `P₁`.',
      },
    ],
    illustrationCaption:
      'Two ellipses connect `P₀` and `P₁`, producing 4 distinct arcs. Toggling `large-arc (0/1)` chooses short vs. long; toggling `sweep (0/1)` chooses clockwise vs. counter-clockwise.',
    pitfalls: [
      'If `(rx, ry)` are too small to span the distance from `P₀` to `P₁`, SVG silently scales both radii up uniformly until the ellipse barely reaches.',
      'An arc where `P₀ === P₁` (a 360° closed circle) draws nothing! Split a full circle into two 180° `A` arcs instead.',
    ],
  },

  'svg-motion-animations': {
    ideaHeadline: 'Morphing an icon is just interpolating its matching control points with spring physics.',
    ideaBody:
      'Icon transitions like Hamburger `≡` ↔ Close `✕` or Play `▶` ↔ Pause `❚❚` feel magical when geometry flows smoothly instead of cross-fading. The secret is structural continuity: keep the exact same elements (or same number of path vertices) across both states, then animate their SVG attributes (`x1, y1, x2, y2`, `d`, or `transform`) with an interruptible spring.',
    techniqueTitle: 'Matched-Topology Geometry Interpolation',
    formula: 'State A (coords) ──[spring(k, c)]──▶ State B (coords)',
    steps: [
      {
        label: 'Design both states with matching primitives',
        detail:
          'Build `≡` and `✕` from the same 3 `<line>` elements (top bar rotates +45°, bottom bar rotates -45°, middle bar scales to 0)—or ensure morphed `<path>` strings share identical command types and vertex counts.',
      },
      {
        label: 'Animate geometry with interruptible springs',
        detail:
          'Drive the attribute/transform swap with spring physics (via WAAPI, Motion, or a tiny spring loop) so rapid double-clicks reverse cleanly mid-morph without snapping.',
      },
      {
        label: 'Use staggered or asymmetrical micro-timing',
        detail:
          'Fading out the middle line slightly faster than the outer bars rotate prevents visual clutter right as the bars cross in the center.',
      },
    ],
    illustrationCaption:
      'Both states share the same 3 `<line>` primitives. Each bar interpolates continuously from horizontal coordinates to diagonal coordinates rather than fading between two separate icons.',
    pitfalls: [
      'CSS `d: path("...")` morphing requires the exact same sequence of path commands (e.g., `M C C Z` to `M C C Z`); mismatched commands snap abruptly.',
      'Always pair visual morphs with accessible button state (`aria-expanded` or updated `aria-label`) so screen readers know the toggle succeeded.',
    ],
  },

  'reusable-path-data': {
    ideaHeadline: 'Define complex geometry once in `<defs>` — but treat every SVG `id` as a global variable.',
    ideaBody:
      'Layering glowing tracks, dashed pulses, and halos along the same curve doesn’t require pasting a 500-character `d="..."` string five times. Putting one `<path id="...">` inside `<defs>` and instantiating it with `<use href="#...">` keeps markup DRY—as long as you remember SVG IDs share one document-wide namespace, so two components with the same `id` will silently hijack each other.',
    techniqueTitle: '`<defs>` + `<use>` Instancing with Scoped Unique IDs',
    formula: '<defs><path id="arc-u1" .../></defs>  →  <use href="#arc-u1" />',
    steps: [
      {
        label: 'Store the blueprint inside `<defs>`',
        detail:
          'Elements inside `<defs>` are never rendered directly; they act as invisible geometric templates ready to be stamped anywhere.',
      },
      {
        label: 'Stamp styled variants with `<use href>`',
        detail:
          'Each `<use>` inherits the geometry while supplying its own `stroke`, `stroke-dasharray`, `filter`, and CSS animation speed—so 5 rainbow bands share 1 path.',
      },
      {
        label: 'Namespace every ID per component instance',
        detail:
          'Generate unique IDs (`useId()` in React, or a module counter/UUID in vanilla JS). If a second copy renders with the same `id` and the first gets `display: none`, the second copy disappears too!',
      },
    ],
    illustrationCaption:
      'One `<path>` inside `<defs>` fans out to multiple styled `<use>` layers. Scoping each instance’s ID prevents two SVGs on the same page from colliding in the global DOM ID map.',
    pitfalls: [
      'A classic production bug: hiding a mobile SVG with `display: none` breaks the desktop SVG if both used `id="grad-1"`, because the browser resolves `url(#grad-1)` to the first matching ID in the DOM.',
      'Prefer `href="#id"` over the deprecated `xlink:href` in modern browsers.',
    ],
  },

  'self-drawing-trick': {
    ideaHeadline: 'A "self-drawing" line is really one giant dash sliding out of an equally giant gap.',
    ideaBody:
      'SVG has no built-in "draw line from 0% to 100%" property. Instead, we hijack `stroke-dasharray` (making one single dash as long as the entire path, followed by an equally long empty gap) and shift `stroke-dashoffset` so the path starts hidden inside the gap and slides smoothly into view. Adding `pathLength="1"` eliminates JavaScript length measurement completely.',
    techniqueTitle: 'Normalized `pathLength="1"` Dash-Offset Reveal',
    formula: 'pathLength="1"  |  dasharray: 1  |  dashoffset: 1 → 0',
    steps: [
      {
        label: 'Normalize the path length to `1`',
        detail:
          'Set `pathLength="1"` on the `<path>` or `<circle>`. Regardless of whether the curve is 47px or 2,340px long, the browser treats its total length as exactly `1.0` unit.',
      },
      {
        label: 'Hide the stroke inside its own gap',
        detail:
          'Set `stroke-dasharray: 1.04` (slight `0.04` buffer prevents sub-pixel rounding leaks with `round` caps) and `stroke-dashoffset: 1.04`. The visible dash sits completely off the start of the curve.',
      },
      {
        label: 'Animate `stroke-dashoffset` down to `0`',
        detail:
          'As `stroke-dashoffset` interpolates from `1.04 → 0`, the solid dash slides forward along the curve, creating an effortless hand-drawn reveal.',
      },
    ],
    illustrationCaption:
      'Think of the stroke as a repeating `[1.0 solid | 1.0 gap]` tape laid over a normalized `0 → 1` path. Sliding `stroke-dashoffset` from `1` to `0` pulls the solid segment smoothly across the viewport.',
    pitfalls: [
      'With `stroke-linecap: round`, a `0`-length dash at `dashoffset: 1` can leave a stray dot at the origin—use `1.04` or fade `opacity: 0 → 1` across the first 5% of the animation.',
      'To draw from the opposite end, animate `stroke-dashoffset` from `-1` to `0` (or reverse the path direction).',
    ],
  },

  'spring-physics-intuition': {
    ideaHeadline: 'A spring doesn’t have a duration — it has stiffness, damping, and mass.',
    ideaBody:
      'Duration-based easing curves assume motion starts from a dead stop and finishes on a fixed timer. Real physical objects obey Hooke’s Law: a spring pulls toward its target proportionally to distance (`stiffness`), friction resists velocity (`damping`), and inertia resists changes in motion (`mass`). That’s why springs naturally preserve velocity when interrupted mid-flight.',
    techniqueTitle: 'Damped Harmonic Oscillator Integration',
    formula: 'F = −k(x − x₀) − c·v,   a = F / m',
    steps: [
      {
        label: 'Compute spring tension + friction force each frame',
        detail:
          'Spring force `−k · displacement` accelerates the object toward the target; damping force `−c · velocity` bleeds off kinetic energy so it eventually settles.',
      },
      {
        label: 'Recognize the three damping regimes',
        detail:
          'Compute damping ratio `ζ = c / (2√(k·m))`: `ζ < 1` is **underdamped** (bouncy overshoot), `ζ = 1` is **critically damped** (fastest settle with zero bounce), and `ζ > 1` is **overdamped** (heavy, sluggish settle).',
      },
      {
        label: 'Carry live velocity across target changes',
        detail:
          'If the user reverses a drawer or drags a card mid-animation, you only update `target`—current `x` and `v` remain intact, creating buttery, momentum-preserving reversals.',
      },
    ],
    illustrationCaption:
      'Three regimes of the exact same Hooke’s Law equation: low damping overshoots and oscillates (underdamped), balanced damping lands cleanly at max speed (critical), high damping creeps slowly (overdamped).',
    pitfalls: [
      'Always clamp `dt` (e.g. `Math.min(dt, 0.032)`) in `requestAnimationFrame` spring loops—otherwise switching browser tabs creates a huge `dt` spike that blows up the numerical integrator!',
      'Set a rest threshold (`|x - target| < 0.001 && |v| < 0.001`) so the loop stops cleanly instead of running forever.',
    ],
  },

  'css-linear-springs': {
    ideaHeadline: 'Pre-simulate a real spring into CSS `linear()` stops — zero JS runtime, one key caveat.',
    ideaBody:
      'CSS’s `linear(...)` timing function accepts an arbitrary list of progress stops and linearly interpolates between them. By running a spring physics solver at build time and sampling ~20–40 points along the settling curve, you get authentic multi-bounce spring physics in pure CSS (GPU-accelerated!). The tradeoff: unlike a live JS spring, CSS transitions still reset velocity if interrupted mid-flight.',
    techniqueTitle: 'Build-Time Spring Sampling + Paired Duration Token',
    formula: '--spring: linear(0, 0.21 4%, 1.16 16%, 0.96 39%, 1);  --spring-time: 640ms;',
    steps: [
      {
        label: 'Simulate the spring until it settles',
        detail:
          'Integrate `(stiffness, damping, mass)` forward in time until displacement and velocity stay within `0.1%` of `1.0`. Record that total settling time (e.g. `640ms`).',
      },
      {
        label: 'Simplify the curve into compact `linear()` stops',
        detail:
          'Sample key inflection points (overshoot peaks, zero-crossings) into `linear(0, y₁ t₁%, ..., 1)`. Even 14–25 stops reproduce the physics curve to sub-pixel accuracy.',
      },
      {
        label: 'Pair curve + duration inside `@supports`',
        detail:
          'Always ship a `--spring-*-time` custom property alongside `--spring-*` and provide a shorter `cubic-bezier` fallback outside `@supports (animation-timing-function: linear(0, 1))`.',
      },
    ],
    illustrationCaption:
      'A continuous spring ODE curve sampled into piecewise-linear stops for CSS `linear()`. Always pair the baked curve with its exact settling duration—stretching or squashing it distorts the physics.',
    pitfalls: [
      'CSS `linear()` is ideal for fire-and-forget UI feedback (hover boops, checkboxes, toasts), whereas drag-and-throw gestures still need a live JS spring to inherit pointer velocity.',
      'Remember to give the `cubic-bezier` fallback a shorter duration (e.g. `320ms` vs `640ms`), because a spring spends its last 40% settling tiny oscillations.',
    ],
  },

  'svg-transforms-origin': {
    ideaHeadline: 'In SVG, `transform-origin: center` silently orbits the canvas corner unless you add `transform-box: fill-box`.',
    ideaBody:
      'In HTML, `transform-origin: 50% 50%` refers to the element’s own bounding box. In SVG, by specification, percentage origins default to `transform-box: view-box`—meaning `(0, 0)` is the top-left corner of the entire `<svg>`, and `50% 50%` is the center of the *whole SVG*, not your shape! One CSS line—`transform-box: fill-box`—makes SVG elements rotate and scale around themselves like HTML.',
    techniqueTitle: 'Local Bounding-Box Pivots with `transform-box: fill-box`',
    formula: 'transform-box: fill-box;   transform-origin: center;',
    steps: [
      {
        label: 'See why default SVG rotation swings wildly',
        detail:
          'Without `transform-box`, rotating a star at `(180, 120)` pivots around `(0, 0)` at the SVG’s top-left corner—sending the star orbiting across the screen like a planet.',
      },
      {
        label: 'Switch reference box to the shape’s own bounds',
        detail:
          'Declare `transform-box: fill-box` on the SVG child element. Now percentages (`0%..100%`) map to that element’s own tight geometric bounding box.',
      },
      {
        label: 'Pin custom pivots effortlessly',
        detail:
          'Set `transform-origin: center` to spin in place, `50% 100%` to hinge from the bottom (like a swaying flower or pendulum), or `12% 95%` for a tilting straw.',
      },
    ],
    illustrationCaption:
      'Left: default `view-box` coordinates pivot around `(0, 0)`, flinging the shape along a giant orbit. Right: `transform-box: fill-box` anchors the pivot right on the shape’s own center.',
    pitfalls: [
      'Even `<g>` groups support `transform-box: fill-box`, computing the tight union box of all children inside the group.',
      'Be aware that strokes are excluded from `fill-box` (it uses the geometric fill bounds); use `stroke-box` if an asymmetric thick stroke shifts the visual center.',
    ],
  },

  'svg-masks-gotchas': {
    ideaHeadline: 'SVG masks read brightness like a dimmer switch: white reveals, black hides, gray fades.',
    ideaBody:
      'Unlike `<clipPath>` (which cuts with a hard binary silhouette), an SVG `<mask>` multiplies every pixel’s visibility by the luminance of the shapes inside it—enabling soft feathering, animated liquid fills, and ring cutouts. The catch: `<mask>` defaults to `objectBoundingBox` units, which can unexpectedly clip shapes with zero width/height (like a horizontal line) or distort strokes.',
    techniqueTitle: 'Luminance Mask Compositing & `maskUnits` Selection',
    formula: 'finalAlpha = sourceAlpha × luminance(mask)   [White=1, Black=0]',
    steps: [
      {
        label: 'Paint visibility with grayscale inside `<mask>`',
        detail:
          'Fill visible areas with `#ffffff` (100% visible), punch holes with `#000000` (0% visible), and use gradients (`white → black`) for soft fading edges.',
      },
      {
        label: 'Animate shapes inside the mask to reveal content',
        detail:
          'Slide a white rectangle upward inside a heart mask for a filling liquid effect, or grow a black inner circle inside a white outer circle for an expanding crisp ring.',
      },
      {
        label: 'Watch the `maskUnits` coordinate trap',
        detail:
          'Default `maskUnits="objectBoundingBox"` scales mask coordinates to the masked element’s box (and clips outside `-10%..110%`). Switch to `maskUnits="userSpaceOnUse"` to work directly in your SVG’s `viewBox` coordinates.',
      },
    ],
    illustrationCaption:
      'Luminance masking multiplies the target graphic by the grayscale mask: white pixels pass 100% through, black pixels punch a transparent cutout, and mid-grays create translucent blends.',
    pitfalls: [
      'Putting a black shape first and white on top hides the cutout—remember painter’s order applies inside `<mask>` too! Paint the white reveal base first, then punch black holes on top.',
      'Like `<defs>`, `<mask id="...">` lives in the global document ID namespace—always generate unique IDs for reusable components.',
    ],
  },

  'animation-categories': {
    ideaHeadline: 'Every animation needs a job — match its energy to how often users see it.',
    ideaBody:
      'Animation feels "too much" not because motion is bad, but when a rare celebratory flourish gets slapped onto a routine click. Classifying motion into four distinct jobs—**Tangible**, **Informative**, **Attention-Focusing**, and **Joyful**—gives you a clear budget for speed, prominence, and restraint.',
    techniqueTitle: 'The 4-Purpose Motion Budget Framework',
    formula: 'High frequency → Subtle & Fast  |  Rare milestone → Expressive & Joyful',
    steps: [
      {
        label: 'Tangible (Direct physical feedback)',
        detail:
          'Button presses, toggle switches, and drag physics. Ultra-fast (`80–180ms`), subtle, and directly tied to pointer input so UI feels solid in your hand.',
      },
      {
        label: 'Informative (Spatial continuity)',
        detail:
          'Drawers sliding, shared-element transitions, list reorders. Explains *where* something came from or went (`200–350ms`) so users never lose context.',
      },
      {
        label: 'Attention-Focusing (Gentle guidance)',
        detail:
          'Error shakes, unread notification badges, pulse rings. Used sparingly to draw the eye to something actionable without nagging.',
      },
      {
        label: 'Joyful (Emotional peaks)',
        detail:
          'Confetti bursts, milestone celebrations, playful boops. Reserved for rewarding moments so the delight stays fresh instead of fatiguing.',
      },
    ],
    illustrationCaption:
      'Plot every animation by frequency vs. prominence: high-frequency Tangible and Informative motions stay tight and quick; rare Joyful peaks earn expressive flourishes.',
    pitfalls: [
      'Never use a 700ms Joyful animation on a primary navigation button users click 50 times a day.',
      'If an animation does none of these four jobs, cut it—silence and stillness make the remaining motion shine.',
    ],
  },

  'button-scaling-trick': {
    ideaHeadline: 'Never `scale()` the button text — grow a decoupled background layer by equal pixels.',
    ideaBody:
      'Applying `transform: scale(1.08)` directly to a wide button has two subtle flaws: first, horizontal expansion (`8% of 220px = 17.6px`) is wildly larger than vertical expansion (`8% of 44px = 3.5px`), breaking visual symmetry; second, scaling rasterized text makes glyphs shimmer and blur. Decoupling the background into a dedicated layer keeps typography razor-sharp at 1:1 while expanding evenly on all sides.',
    techniqueTitle: 'Decoupled Symmetric Background Layer (`inset`)',
    formula: '.bg { inset: 0; }  →  :hover .bg { inset: -4px; }  (text stays 1:1)',
    steps: [
      {
        label: 'Split the button into background + foreground layers',
        detail:
          'Make the `<button>` transparent with `position: relative`, place an absolute background `::before` (or `<span>`) behind it (`z-index: -1`), and keep the text in a static foreground span.',
      },
      {
        label: 'Expand the background symmetrically in pixels',
        detail:
          'Grow the background outward by an equal pixel delta (`inset: -4px` or asymmetric `scaleX`/`scaleY` calculated from aspect ratio) on hover, and contract slightly (`inset: 2px`) on `:active`.',
      },
      {
        label: 'Leave typography untouched at native 1:1 resolution',
        detail:
          'Because the text node never scales, sub-pixel font hinting stays crisp with zero wobble, while the button still feels delightfully plump and tactile.',
      },
    ],
    illustrationCaption:
      'Left: naive `scale(1.1)` stretches a wide button far more horizontally than vertically and blurs the label. Right: expanding only the background layer gives uniform pixel padding while text stays pin-sharp.',
    pitfalls: [
      'Animate `transform` on a slightly oversized background or use `clip-path`/`inset` carefully—on small buttons `inset` transitions stay silky, or compute aspect-matched `scaleX`/`scaleY` for pure GPU compositing.',
      'Remember `isolation: isolate` on the button so `z-index: -1` stays inside the button instead of slipping behind the page background!',
    ],
  },

  'boops': {
    ideaHeadline: 'A "boop" is a playful tap on the nose — it springs out and immediately snaps back.',
    ideaBody:
      'Ordinary hover transitions hold the element tilted or shifted for as long as the mouse sits on top, which can look awkward and frozen if the user parks their cursor. A **boop** (coined by Josh Comeau) treats hover as a brief impulse: nudge the icon with a spring for ~150ms, then release it back to rest even while the cursor is still hovering.',
    techniqueTitle: 'Timed Transient Impulse + Spring Return',
    formula: 'pointerenter → apply transform → setTimeout(150ms) → return to rest',
    steps: [
      {
        label: 'Apply the nudge transform on `pointerenter`',
        detail:
          'When the pointer enters the trigger, immediately set a playful transform (`rotate(15deg) scale(1.12)`) backed by a bouncy spring transition.',
      },
      {
        label: 'Schedule an automatic release ~150ms later',
        detail:
          'Start a short `setTimeout` (`120–180ms`) that clears the transform back to `none`. Before the outward spring even finishes settling, the spring reverses gracefully back home.',
      },
      {
        label: 'Keep the trigger larger than the moving child',
        detail:
          'Attach `pointerenter` to the stable parent wrapper/button—never the moving icon itself—so the icon nudging away from the cursor never causes a jittery enter/leave loop.',
      },
    ],
    illustrationCaption:
      'A classic `:hover` state holds the element displaced until the cursor leaves. A Boop fires a short 150ms pulse and springs right back to zero, feeling mischievous and lightweight.',
    pitfalls: [
      'Always clear any pending timer on re-trigger (`clearTimeout`) and on component unmount to avoid stale callbacks.',
      'Respect `prefers-reduced-motion`: skip the impulse transform entirely when reduced motion is active.',
    ],
  },

  'squash-and-stretch': {
    ideaHeadline: 'Conserve visual volume: when an object squashes wider, it must get shorter.',
    ideaBody:
      'Disney’s #1 principle of animation gives rigid UI elements a sense of weight, elasticity, and speed. The secret to making squash-and-stretch feel believable rather than glitchy is **volume conservation**: the product `scaleX × scaleY` stays close to `1.0`. Flatten on impact (`1.25 × 0.78`), elongate during peak speed (`0.84 × 1.18`), and relax to `1 × 1` at the apex.',
    techniqueTitle: 'Volume-Preserving Scale Keyframes (`scaleX · scaleY ≈ 1`)',
    formula: 'scaleX = 1 + s,   scaleY = 1 / (1 + s)   ⇒   area = constant',
    steps: [
      {
        label: 'Anchor `transform-origin` to the contact surface',
        detail:
          'For a bouncing ball hitting the floor, set `transform-origin: 50% 100%` (bottom center). Otherwise, squashing shrinks the bottom upward and makes the ball float off the ground!',
      },
      {
        label: 'Squash at impact, stretch at peak velocity',
        detail:
          'At contact (`0%`), widen X and compress Y (`scale(1.24, 0.80)`). Right after launch (`20%`), reverse into a vertical stretch (`scale(0.86, 1.16)`) aligned with velocity.',
      },
      {
        label: 'Return to natural proportions at rest / apex',
        detail:
          'At the top of the arc (`100%`), velocity hits zero, so the shape relaxes back to `scale(1, 1)` before accelerating downward again.',
      },
    ],
    illustrationCaption:
      'Across a bounce cycle, the ball’s surface area stays constant: wide and flat on impact (`scaleX > 1, scaleY < 1`), tall and lean at high speed (`scaleX < 1, scaleY > 1`), and round at the weightless apex.',
    pitfalls: [
      'Keep deformation subtle in UI (`±8%` to `±20%`); heavy cartoon squash (`±50%`) works for playful mascots but feels chaotic on serious controls.',
      'Never apply squash-and-stretch directly to text containers—keep it on icons, indicators, and shape primitives.',
    ],
  },

  'asymmetrical-animations': {
    ideaHeadline: 'Snap IN fast so it feels responsive; linger OUT slowly so it feels luxurious.',
    ideaBody:
      'Most CSS transitions put one `transition: transform 300ms` on the base selector, making hover-in and hover-out identical. That’s a bad compromise: `300ms` feels sluggish on hover-in, while `100ms` feels abrupt and choppy on hover-out. Splitting enter (`90–140ms`) and exit (`450–650ms`) gives you instant responsiveness *and* silky polish.',
    techniqueTitle: 'Dual-Timing CSS Transition Override',
    formula: '.item { transition: 550ms ease-out; }   .item:hover { transition: 100ms ease-out; }',
    steps: [
      {
        label: 'Put the SLOW exit transition on the base rule',
        detail:
          'Because CSS applies whichever `transition` is active in the *destination* state, the base `.item` rule governs what happens when `:hover` ends (returning to rest).',
      },
      {
        label: 'Put the FAST enter transition inside `:hover`',
        detail:
          'The instant the cursor enters, `:hover` matches and its `100ms` timing drives the entrance—making grids of cards or tooltips wake up immediately under the pointer.',
      },
      {
        label: 'Enjoy trailing "wake" effects for free',
        detail:
          'Sweep your mouse rapidly across a row of asymmetrically timed tiles: each tile lights up instantly under your cursor while previous tiles fade gently behind you like ripples in water.',
      },
    ],
    illustrationCaption:
      'Steep, crisp `100ms` rise when `:hover` engages, followed by a gentle `550ms` decay when the pointer leaves—driven purely by placing the fast timing inside `:hover` and the slow timing on the base class.',
    pitfalls: [
      'It’s easy to flip these backwards by accident! Remember: CSS uses the transition declared on the **state you are entering**, not the state you are leaving.',
      'Works equally well for modal open vs. close (`open` = slightly slower & welcoming, `close` = crisp & fast so users aren’t held up).',
    ],
  },

  'action-driven-animations': {
    ideaHeadline: 'Two clicks that close the same card shouldn’t leave the screen the same way.',
    ideaBody:
      'A card disappearing from a list has only one final state ("gone"), so naive UI plays the same generic fade-out whether the user approved, archived, or deleted it. **Action-driven choreography** encodes *intent* into the exit trajectory—lifting upward for success, tucking sideways into an archive tray, or collapsing/shaking for deletion—so users get instant subconscious confirmation of what just happened.',
    techniqueTitle: 'Intent-Tagged Exit Choreography',
    formula: 'exitVector = f(userAction)  →  [approve ↑ | archive ↘ | delete ✕]',
    steps: [
      {
        label: 'Capture the semantic intent before unmounting',
        detail:
          'Tag the outgoing element with `data-exit="approve" | "archive" | "delete"` (or invoke a matching Web Animation) before removing it from state.',
      },
      {
        label: 'Align direction with spatial & emotional metaphors',
        detail:
          'Send "Approve / Send" upward with a positive tint; pull "Archive" toward the sidebar/tray icon; shrink and drop "Delete" with a brief warning flash.',
      },
      {
        label: 'Delay DOM removal until the exit finishes',
        detail:
          'Await `anim.finished` (or `animationend`) before deleting the item from your list and collapsing the remaining row height smoothly.',
      },
    ],
    illustrationCaption:
      'One resting card branches into three distinct physical exit paths depending on which button was clicked—turning the exit motion itself into semantic confirmation.',
    pitfalls: [
      'Disable the card’s buttons immediately once an exit begins so users cannot trigger two conflicting exit actions on the same item.',
      'Under `prefers-reduced-motion`, replace directional flight with a brief color/badge confirmation + clean fade.',
    ],
  },

  'nested-transforms': {
    ideaHeadline: 'Stack independent pivots on parent & child to create lifelike follow-through.',
    ideaBody:
      'A single element can only have one `transform-origin` and one easing curve, which makes complex icons (like a waving hand, nodding head, or our Juicebox carton + straw!) move like stiff plastic cutouts. By nesting a child inside a parent—each with its own local pivot and a tiny `+40ms` spring delay on the child—the child inherits the parent’s motion *plus* adds secondary whip and settle.',
    techniqueTitle: 'Hierarchical Transform Composition & Secondary Delay',
    formula: 'M_child_world = M_parent(t) · M_child_local(t − Δt)',
    steps: [
      {
        label: 'Group sub-parts according to physical joints',
        detail:
          'Place the attached accessory (straw, lid, arm, badge) inside the parent container (carton, torso, folder) so whenever the parent rotates or lifts, the child rides along automatically.',
      },
      {
        label: 'Give each level its own local `transform-origin`',
        detail:
          'Pivot the parent around its base (`50% 85%`) and pivot the nested child around the exact socket where it connects (`12% 95%`), using `transform-box: fill-box` in SVG.',
      },
      {
        label: 'Offset the child’s spring by 30–60ms',
        detail:
          'Adding a slight `transition-delay: 45ms` (or looser spring) on the child creates Disney’s "follow-through and overlapping action"—the secret sauce behind charming character UI.',
      },
    ],
    illustrationCaption:
      'The parent pivots around hinge `O₁`, carrying the child’s entire coordinate space with it. Simultaneously, the child rotates around its own local hinge `O₂` with a `+45ms` delay for organic follow-through.',
    pitfalls: [
      'Avoid putting `overflow: hidden` on the parent wrapper, or the child’s delayed overshoot will clip right at the parent’s edge.',
      'Keep hierarchy depth to 2–3 levels—deeply nested counter-rotations become hard to reason about.',
    ],
  },

  'staggered-animations': {
    ideaHeadline: 'Multiply an item’s index by a tiny delay so lists cascade like dominoes.',
    ideaBody:
      'When 8 menu items pop in simultaneously, the eye sees a jarring rectangular slab. Offsetting each sibling by just `30–55ms` guides the eye naturally down the list and makes the interface feel remarkably fluid—even though every item runs the exact same 220ms animation. Just remember to cap the max delay so item #30 doesn’t arrive two seconds late!',
    techniqueTitle: 'Index-Driven Delay Cascade with Hard Cap',
    formula: 'animation-delay: calc(min(var(--i), 6) * var(--stagger, 45ms))',
    steps: [
      {
        label: 'Pass each item’s position as a CSS variable',
        detail:
          'Set `style="--i: 0"`, `"--i: 1"`, `"--i: 2"` on each sibling (or use modern CSS `sibling-index()` where supported, with `--i` as a rock-solid universal pattern).',
      },
      {
        label: 'Compute staggered delay right in CSS',
        detail:
          'Use `animation-delay: calc(var(--i) * 45ms)` paired with `animation-fill-mode: backwards` so waiting items stay cleanly at their `from` state (`opacity: 0`) until their turn starts.',
      },
      {
        label: 'Cap total stagger time for long lists',
        detail:
          'Wrap the index with `min(var(--i), 6)` so the first wave cascades gracefully across ~270ms and deeper items never leave users waiting.',
      },
    ],
    illustrationCaption:
      'Each row runs the exact same short entrance bar, shifted right by `i × stagger`. A hard cap clamps deep rows so long lists stay brisk instead of dragging on.',
    pitfalls: [
      'Forgetting `animation-fill-mode: backwards` (or `both`) causes delayed items to flash visibly at full opacity before jumping back to `from` when their delay expires!',
      'Keep per-item stagger small (`25–55ms`); anything above `90ms` starts feeling like lag.',
    ],
  },

  'personalized-animations': {
    ideaHeadline: 'Delight newcomers on visit #1, then get out of the way for power users.',
    ideaBody:
      'First-time visitors appreciate expressive onboarding motion that explains spatial layout and celebrates discovery. By visit #20, that exact same 800ms flourish feels like molasses. Tracking interaction frequency locally and mapping it through `clampedNormalize()` lets your UI gracefully tighten its own durations—respecting both newcomers and experts automatically.',
    techniqueTitle: 'Frequency-Adaptive Time Scaling (`clampedNormalize`)',
    formula: 'scale = clampedNormalize(uses, 1, 8, 1.0, 0.25)',
    steps: [
      {
        label: 'Count lightweight local interactions',
        detail:
          'Increment a tiny `localStorage` counter (or per-session count) each time the user triggers a repeated workflow like opening a command palette or completing a card.',
      },
      {
        label: 'Map usage count to a motion speed multiplier',
        detail:
          'Use `clampedNormalize(count, 1, 8, 1.0, 0.25)` so the first interaction plays at full `1.0×` splendor, intermediate visits smoothly tighten, and power users settle at a crisp `0.25×` floor.',
      },
      {
        label: 'Drive CSS durations from one root variable',
        detail:
          'Expose `--motion-scale` on the element or `:root` and multiply durations (`calc(480ms * var(--motion-scale))`) so every transition adapts together.',
      },
    ],
    illustrationCaption:
      'Motion duration ramps smoothly downward as interaction count climbs: generous storytelling on visit 1, brisk efficiency for repeat visitors, and a hard floor so transitions stay coherent.',
    pitfalls: [
      'Never scale down to `0ms` unexpectedly if a transition provides spatial orientation—a crisp `0.25×` (`~100–140ms`) preserves continuity while feeling instant.',
      'Always let OS `prefers-reduced-motion: reduce` take highest priority over any adaptive curve.',
    ],
  },

  'sound-design-tips': {
    ideaHeadline: 'Identical repeating sounds fatigue the ear; tiny pitch & tone variations feel physical.',
    ideaBody:
      'In the real world, no two wooden taps or keyboard clicks sound mathematically identical—air pressure, finger angle, and material resonance vary subtly every time. Playing the exact same static audio sample over and over screams "robotic UI." Varying playback pitch by `±5%`, pairing distinct rising/falling tones for ON/OFF toggles, and ramping pitch across streaks turns audio into tactile craft.',
    techniqueTitle: 'Micro-Detuned Synthesis & Pitch-Mapped State Pairs',
    formula: 'freq = baseFreq × (1 + random(−0.06, +0.06)) × comboRamp',
    steps: [
      {
        label: 'Add ±4–7% random pitch & gain jitter',
        detail:
          'Modulate oscillator frequency or `AudioBufferSourceNode.playbackRate` by a tiny random factor on every click so rapid interactions sound organic rather than like a machine gun.',
      },
      {
        label: 'Design directional ON / OFF tone pairs',
        detail:
          'Play a brighter, slightly rising pitch interval when toggling something ON (or opening), and a softer, slightly lower pitch when toggling OFF (or closing)—mirroring physical switches.',
      },
      {
        label: 'Use Web Audio envelopes with zero-click ramps',
        detail:
          'Shape short UI sounds (`25–90ms`) with an `exponentialRampToValueAtTime` gain decay down to `0.001` so oscillators never produce harsh speaker pops on cutoff.',
      },
    ],
    illustrationCaption:
      'Top: identical flat pulses cause rapid ear fatigue. Bottom: subtle `±6%` pitch jitter, rising `ON ↑` / falling `OFF ↓` toggle pairs, and ascending combo ramps make audio feel genuinely physical.',
    pitfalls: [
      'Browsers block `AudioContext` until the first user gesture—lazily create or call `ctx.resume()` inside click/keydown handlers.',
      'Always provide an obvious, persistent mute toggle and keep UI sound volume low (`gain ≤ 0.15`) so it complements rather than startles.',
    ],
  },
};
