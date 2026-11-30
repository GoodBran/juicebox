/**
 * SVG <path d="..."> command parser & stepper for PathStepper Studio.
 */

export interface PathStep {
  index: number;
  command: string;
  name: string;
  isRelative: boolean;
  rawSegment: string;
  args: number[];
  from: { x: number; y: number };
  to: { x: number; y: number };
  controlPoints: Array<{ x: number; y: number; label: string }>;
  cumulativeD: string;
  explanation: string;
}

const COMMAND_NAMES: Record<string, string> = {
  M: 'Move To',
  L: 'Line To',
  H: 'Horizontal Line',
  V: 'Vertical Line',
  Q: 'Quadratic Bézier',
  T: 'Smooth Quadratic',
  C: 'Cubic Bézier',
  S: 'Smooth Cubic',
  A: 'Elliptical Arc',
  Z: 'Close Path',
};

const PARAM_COUNTS: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  Q: 4,
  T: 2,
  C: 6,
  S: 4,
  A: 7,
  Z: 0,
};

function fmt(n: number): string {
  return Number(n.toFixed(1)).toString();
}

export function parseSvgPathSteps(d: string): PathStep[] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];

  const steps: PathStep[] = [];
  let i = 0;
  let curX = 0;
  let curY = 0;
  let startX = 0;
  let startY = 0;
  let lastCmd = '';
  let lastControl: { x: number; y: number } | null = null;
  let cumulative = '';

  while (i < tokens.length) {
    let cmd = tokens[i];
    if (/^[a-zA-Z]$/.test(cmd)) {
      i++;
    } else if (lastCmd) {
      // Implicit repeated command (after M comes L)
      cmd = lastCmd === 'M' ? 'L' : lastCmd === 'm' ? 'l' : lastCmd;
    } else {
      break;
    }

    const upper = cmd.toUpperCase();
    const isRel = cmd !== upper;
    const count = PARAM_COUNTS[upper];
    if (count === undefined) break;

    const args: number[] = [];
    for (let k = 0; k < count; k++) {
      if (i >= tokens.length || /^[a-zA-Z]$/.test(tokens[i])) break;
      args.push(parseFloat(tokens[i++]));
    }
    if (args.length < count) break;

    const from = { x: curX, y: curY };
    const controlPoints: Array<{ x: number; y: number; label: string }> = [];
    let to = { x: curX, y: curY };
    let explanation = '';

    switch (upper) {
      case 'M': {
        to = { x: isRel ? curX + args[0] : args[0], y: isRel ? curY + args[1] : args[1] };
        startX = to.x;
        startY = to.y;
        lastControl = null;
        explanation = `Lift pen and jump to (${fmt(to.x)}, ${fmt(to.y)}).`;
        break;
      }
      case 'L': {
        to = { x: isRel ? curX + args[0] : args[0], y: isRel ? curY + args[1] : args[1] };
        lastControl = null;
        explanation = `Draw straight line to (${fmt(to.x)}, ${fmt(to.y)}).`;
        break;
      }
      case 'H': {
        to = { x: isRel ? curX + args[0] : args[0], y: curY };
        lastControl = null;
        explanation = `Draw horizontal line to x = ${fmt(to.x)}.`;
        break;
      }
      case 'V': {
        to = { x: curX, y: isRel ? curY + args[0] : args[0] };
        lastControl = null;
        explanation = `Draw vertical line to y = ${fmt(to.y)}.`;
        break;
      }
      case 'Q': {
        const cx = isRel ? curX + args[0] : args[0];
        const cy = isRel ? curY + args[1] : args[1];
        to = { x: isRel ? curX + args[2] : args[2], y: isRel ? curY + args[3] : args[3] };
        controlPoints.push({ x: cx, y: cy, label: 'CP' });
        lastControl = { x: cx, y: cy };
        explanation = `Quadratic curve pulled by (${fmt(cx)}, ${fmt(cy)}) to (${fmt(to.x)}, ${fmt(to.y)}).`;
        break;
      }
      case 'T': {
        const cx: number = lastControl ? 2 * curX - lastControl.x : curX;
        const cy: number = lastControl ? 2 * curY - lastControl.y : curY;
        to = { x: isRel ? curX + args[0] : args[0], y: isRel ? curY + args[1] : args[1] };
        controlPoints.push({ x: cx, y: cy, label: 'Reflected CP' });
        lastControl = { x: cx, y: cy };
        explanation = `Smooth quadratic reflecting prior handle to (${fmt(to.x)}, ${fmt(to.y)}).`;
        break;
      }
      case 'C': {
        const c1x = isRel ? curX + args[0] : args[0];
        const c1y = isRel ? curY + args[1] : args[1];
        const c2x = isRel ? curX + args[2] : args[2];
        const c2y = isRel ? curY + args[3] : args[3];
        to = { x: isRel ? curX + args[4] : args[4], y: isRel ? curY + args[5] : args[5] };
        controlPoints.push({ x: c1x, y: c1y, label: 'CP1' }, { x: c2x, y: c2y, label: 'CP2' });
        lastControl = { x: c2x, y: c2y };
        explanation = `Cubic Bézier with handles (${fmt(c1x)},${fmt(c1y)}) & (${fmt(c2x)},${fmt(c2y)}) to (${fmt(to.x)},${fmt(to.y)}).`;
        break;
      }
      case 'S': {
        const c1x = lastControl ? 2 * curX - lastControl.x : curX;
        const c1y = lastControl ? 2 * curY - lastControl.y : curY;
        const c2x = isRel ? curX + args[0] : args[0];
        const c2y = isRel ? curY + args[1] : args[1];
        to = { x: isRel ? curX + args[2] : args[2], y: isRel ? curY + args[3] : args[3] };
        controlPoints.push({ x: c1x, y: c1y, label: 'Refl CP1' }, { x: c2x, y: c2y, label: 'CP2' });
        lastControl = { x: c2x, y: c2y };
        explanation = `Smooth cubic Bézier to (${fmt(to.x)}, ${fmt(to.y)}).`;
        break;
      }
      case 'A': {
        const [rx, ry, rot, largeArc, sweep, ex, ey] = args;
        to = { x: isRel ? curX + ex : ex, y: isRel ? curY + ey : ey };
        lastControl = null;
        explanation = `Arc radii (${fmt(rx)}, ${fmt(ry)}), rot ${fmt(rot)}°, ${largeArc ? 'large' : 'small'} arc, ${sweep ? 'clockwise' : 'counter-CW'} → (${fmt(to.x)}, ${fmt(to.y)}).`;
        break;
      }
      case 'Z': {
        to = { x: startX, y: startY };
        lastControl = null;
        explanation = `Close subpath back to start (${fmt(startX)}, ${fmt(startY)}).`;
        break;
      }
    }

    const rawSegment = count === 0 ? cmd : `${cmd} ${args.join(' ')}`;
    cumulative = cumulative ? `${cumulative} ${rawSegment}` : rawSegment;

    steps.push({
      index: steps.length,
      command: cmd,
      name: COMMAND_NAMES[upper] ?? cmd,
      isRelative: isRel,
      rawSegment,
      args,
      from,
      to,
      controlPoints,
      cumulativeD: cumulative,
      explanation,
    });

    curX = to.x;
    curY = to.y;
    lastCmd = cmd;
  }

  return steps;
}
