import type { TrickCode } from './types';

/**
 * Generates an isolated, zero-CDN, offline-ready HTML document for `<iframe sandbox="allow-scripts">`
 * using `srcdoc`. Injects all core math helpers and bridges `console.log`/`error` to the parent.
 */
export function buildSandboxSrcdoc(
  code: Pick<TrickCode, 'html' | 'css' | 'js'>,
  opts: { dark: boolean; channelId: string },
): string {
  const safeCss = code.css.replace(/<\/style/gi, '<\\/style');
  const safeJs = code.js.replace(/<\/script/gi, '<\\/script');
  const bg = opts.dark ? '#181426' : '#FAF7F0';
  const fg = opts.dark ? '#FAF6EE' : '#241E2E';
  const btnBg = opts.dark ? '#FB7185' : '#E11D48';
  const btnFg = opts.dark ? '#1C0C14' : '#FFFFFF';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    min-height: 100%;
    height: 100%;
    background: ${bg};
    color: ${fg};
    font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  }
  body {
    display: grid;
    place-items: center;
    padding: 20px;
    overflow: hidden;
  }
  button {
    font-family: inherit;
    font-weight: 700;
    cursor: pointer;
    border: 0;
    border-radius: 12px;
    background: ${btnBg};
    color: ${btnFg};
    padding: 10px 18px;
    box-shadow: 0 6px 18px -4px rgba(225, 29, 72, 0.35);
    font-size: 15px;
    transition: transform 140ms ease, box-shadow 140ms ease;
  }
  button:hover {
    transform: translateY(-1px);
  }
  button:active {
    transform: scale(0.97);
  }
  ${safeCss}
</style>
</head>
<body>
${code.html}
<script>
(function() {
  const CHANNEL = ${JSON.stringify(opts.channelId)};
  function send(level, args) {
    try {
      const text = Array.from(args).map(function(a) {
        if (a instanceof Error) return a.message;
        if (typeof a === 'object' && a !== null) {
          try { return JSON.stringify(a); } catch(_) { return String(a); }
        }
        return String(a);
      }).join(' ');
      parent.postMessage({ type: 'juicebox-console', channel: CHANNEL, level: level, text: text }, '*');
    } catch (_) {}
  }
  const origLog = console.log;
  const origWarn = console.warn;
  const origErr = console.error;
  console.log = function() { send('log', arguments); origLog.apply(console, arguments); };
  console.warn = function() { send('warn', arguments); origWarn.apply(console, arguments); };
  console.error = function() { send('error', arguments); origErr.apply(console, arguments); };
  window.addEventListener('error', function(e) { send('error', [e.message || 'Runtime error']); });
  window.addEventListener('unhandledrejection', function(e) { send('error', [String(e.reason || 'Unhandled promise rejection')]); });

  // Built-in course utility helpers available globally in every sandbox
  window.range = function(start, end, step) {
    step = step === undefined ? 1 : step;
    if (end === undefined) { end = start; start = 0; }
    var out = [];
    for (var i = start; i < end; i += step) out.push(i);
    return out;
  };
  window.random = function(min, max) { return Math.random() * (max - min) + min; };
  window.sample = function(arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  window.clamp = function(val, min, max) {
    min = min === undefined ? 0 : min;
    max = max === undefined ? 1 : max;
    return Math.max(min, Math.min(max, val));
  };
  window.normalize = function(val, cMin, cMax, nMin, nMax) {
    nMin = nMin === undefined ? 0 : nMin;
    nMax = nMax === undefined ? 1 : nMax;
    if (cMax === cMin) return nMin;
    return (nMax - nMin) * ((val - cMin) / (cMax - cMin)) + nMin;
  };
  window.clampedNormalize = function(val, cMin, cMax, nMin, nMax) {
    nMin = nMin === undefined ? 0 : nMin;
    nMax = nMax === undefined ? 1 : nMax;
    return window.clamp(window.normalize(val, cMin, cMax, nMin, nMax), Math.min(nMin, nMax), Math.max(nMin, nMax));
  };
  window.convertPolarToCartesian = function(angleDeg, distance) {
    var rad = (angleDeg * Math.PI) / 180;
    return { x: Math.cos(rad) * distance, y: Math.sin(rad) * distance };
  };
})();
</script>
<script>
try {
${safeJs}
} catch (err) {
  console.error(err);
}
</script>
</body>
</html>`;
}
