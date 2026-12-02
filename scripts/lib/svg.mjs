// Shared SVG → "logo manifest" logic.
// Turns any reasonably clean logo SVG into a flat list of animatable "pieces":
// absolute coordinates, transforms baked in, CSS classes resolved, compound
// paths split into islands (outer shape + its holes stay together).
import { parse } from 'svgson';
import {
  parsePath,
  reduceInstructions,
  serializeInstructions,
  getSubpaths,
  getBoundingBox,
  getLength,
  getPointAtLength,
} from '@remotion/paths';

const SKIP_TAGS = new Set([
  'defs', 'clipPath', 'mask', 'symbol', 'title', 'desc', 'metadata',
  'style', 'script', 'linearGradient', 'radialGradient', 'pattern', 'filter',
]);
const SHAPE_TAGS = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line']);
const INHERITED = ['fill', 'fill-rule', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'stroke-linecap', 'stroke-linejoin'];

// ---------- CSS ----------
function parseCss(text) {
  const rules = [];
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of clean.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const decls = parseDecls(m[2]);
    for (const sel of m[1].split(',').map((s) => s.trim()).filter(Boolean)) {
      rules.push({ sel, decls });
    }
  }
  return rules;
}
function parseDecls(str) {
  const out = {};
  for (const part of (str || '').split(';')) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}
function matchSel(sel, node) {
  // supports: .class, #id, tag, tag.class (simple selectors only)
  const m = sel.match(/^([a-zA-Z][\w-]*)?((?:[.#][\w-]+)*)$/);
  if (!m) return false;
  if (m[1] && m[1] !== node.name) return false;
  const classes = (node.attributes.class || '').split(/\s+/);
  for (const tok of m[2].match(/[.#][\w-]+/g) || []) {
    if (tok[0] === '.' && !classes.includes(tok.slice(1))) return false;
    if (tok[0] === '#' && node.attributes.id !== tok.slice(1)) return false;
  }
  return Boolean(m[1] || m[2]);
}

// ---------- transforms ----------
const I = [1, 0, 0, 1, 0, 0];
const mul = (a, b) => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
];
function parseTransform(str) {
  let m = I;
  if (!str) return m;
  for (const t of str.matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const v = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let n = I;
    switch (t[1]) {
      case 'matrix': n = v; break;
      case 'translate': n = [1, 0, 0, 1, v[0] || 0, v[1] || 0]; break;
      case 'scale': n = [v[0], 0, 0, v[1] ?? v[0], 0, 0]; break;
      case 'rotate': {
        const a = (v[0] * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
        n = [c, s, -s, c, 0, 0];
        if (v.length === 3) n = mul(mul([1, 0, 0, 1, v[1], v[2]], n), [1, 0, 0, 1, -v[1], -v[2]]);
        break;
      }
      case 'skewX': n = [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0]; break;
      case 'skewY': n = [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0]; break;
    }
    m = mul(m, n);
  }
  return m;
}
const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
function transformInstructions(ins, m) {
  if (m.every((v, i) => v === I[i])) return ins;
  return ins.map((c) => {
    if (c.type === 'Z') return c;
    const [x, y] = ap(m, c.x, c.y);
    if (c.type === 'C') {
      const [a, b] = ap(m, c.cp1x, c.cp1y);
      const [d, e] = ap(m, c.cp2x, c.cp2y);
      return { type: 'C', cp1x: a, cp1y: b, cp2x: d, cp2y: e, x, y };
    }
    return { ...c, x, y };
  });
}

// ---------- shapes → path ----------
const num = (v, d = 0) => (v === undefined ? d : parseFloat(v));
function shapeToD(node) {
  const a = node.attributes;
  switch (node.name) {
    case 'path': return a.d;
    case 'rect': {
      const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height);
      let rx = num(a.rx, NaN), ry = num(a.ry, NaN);
      if (isNaN(rx)) rx = isNaN(ry) ? 0 : ry;
      if (isNaN(ry)) ry = rx;
      rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
      if (!rx) return `M${x},${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + rx},${y}H${x + w - rx}A${rx},${ry} 0 0 1 ${x + w},${y + ry}V${y + h - ry}A${rx},${ry} 0 0 1 ${x + w - rx},${y + h}H${x + rx}A${rx},${ry} 0 0 1 ${x},${y + h - ry}V${y + ry}A${rx},${ry} 0 0 1 ${x + rx},${y}Z`;
    }
    case 'circle':
    case 'ellipse': {
      const cx = num(a.cx), cy = num(a.cy);
      const rx = node.name === 'circle' ? num(a.r) : num(a.rx);
      const ry = node.name === 'circle' ? num(a.r) : num(a.ry);
      return `M${cx - rx},${cy}A${rx},${ry} 0 1 0 ${cx + rx},${cy}A${rx},${ry} 0 1 0 ${cx - rx},${cy}Z`;
    }
    case 'polygon':
    case 'polyline': {
      const p = (a.points || '').trim().split(/[\s,]+/).map(Number);
      let d = '';
      for (let i = 0; i + 1 < p.length; i += 2) d += `${i ? 'L' : 'M'}${p[i]},${p[i + 1]}`;
      return node.name === 'polygon' ? d + 'Z' : d;
    }
    case 'line': return `M${num(a.x1)},${num(a.y1)}L${num(a.x2)},${num(a.y2)}`;
  }
  return null;
}

// ---------- colors ----------
const NAMED = { black: '#000000', white: '#ffffff', red: '#ff0000', none: 'none', currentcolor: '#000000' };
export function normColor(c) {
  if (!c) return null;
  c = c.trim().toLowerCase();
  if (NAMED[c]) return NAMED[c];
  if (/^#[0-9a-f]{3}$/.test(c)) return '#' + [...c.slice(1)].map((x) => x + x).join('');
  if (/^#[0-9a-f]{6}$/.test(c)) return c;
  const m = c.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const [r, g, b] = m[1].split(',').map((s) => parseFloat(s));
    return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  }
  return c; // url(#...) etc. handled by caller
}
export function luminance(hex) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// ---------- geometry helpers ----------
function samplePolygon(d, n = 48) {
  const len = getLength(d);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const p = getPointAtLength(d, (len * i) / n);
    pts.push([p.x, p.y]);
  }
  return pts;
}
function polyArea(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}
function inPoly([x, y], pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const bboxOf = (d) => {
  const b = getBoundingBox(d);
  return { x: b.x1, y: b.y1, w: b.x2 - b.x1, h: b.y2 - b.y1 };
};
const unionBox = (boxes) => {
  const x1 = Math.min(...boxes.map((b) => b.x)), y1 = Math.min(...boxes.map((b) => b.y));
  const x2 = Math.max(...boxes.map((b) => b.x + b.w)), y2 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
};

// Split a compound path into islands: each outer contour together with its holes.
function splitIslands(d) {
  const subs = getSubpaths(d).filter((s) => /[LC]/.test(s));
  if (subs.length <= 1) return subs.length ? [d] : [];
  const info = subs.map((s) => {
    const poly = samplePolygon(s);
    return { s, poly, area: polyArea(poly), box: bboxOf(s), parent: -1, depth: 0 };
  });
  const order = info.map((_, i) => i).sort((a, b) => info[b].area - info[a].area);
  for (let oi = 0; oi < order.length; oi++) {
    const i = order[oi];
    const probe = [info[i].poly[0], info[i].poly[Math.floor(info[i].poly.length / 3)], info[i].poly[Math.floor((2 * info[i].poly.length) / 3)]];
    // smallest larger contour that contains this one
    for (let oj = oi - 1; oj >= 0; oj--) {
      const j = order[oj];
      const bj = info[j].box, bi = info[i].box;
      if (bi.x < bj.x - 0.01 || bi.y < bj.y - 0.01 || bi.x + bi.w > bj.x + bj.w + 0.01 || bi.y + bi.h > bj.y + bj.h + 0.01) continue;
      if (probe.filter((p) => inPoly(p, info[j].poly)).length >= 2) {
        info[i].parent = j;
        info[i].depth = info[j].depth + 1;
        break;
      }
    }
  }
  const islands = new Map();
  for (const i of order) {
    const it = info[i];
    const root = it.depth % 2 === 0 ? i : it.parent; // holes join their container
    if (!islands.has(root)) islands.set(root, []);
    islands.get(root).push(it.s);
  }
  return [...islands.values()].map((parts) => parts.join(' '));
}

// ---------- clustering ----------
function intervalsCluster(items, lo, hi, gap) {
  const sorted = [...items].sort((a, b) => lo(a) - lo(b));
  const groups = [];
  let cur = null, curHi = -Infinity;
  for (const it of sorted) {
    if (cur && lo(it) - curHi <= gap) {
      cur.push(it);
      curHi = Math.max(curHi, hi(it));
    } else {
      cur = [it];
      groups.push(cur);
      curHi = hi(it);
    }
  }
  return groups;
}

function assignLayout(pieces, logoBox, warnings) {
  // 1) split into big clusters (icon vs wordmark) along X, else along Y
  const gapX = logoBox.w * 0.035, gapY = logoBox.h * 0.06;
  let clusters = intervalsCluster(pieces, (p) => p.bbox.x, (p) => p.bbox.x + p.bbox.w, gapX);
  let axis = 'horizontal';
  if (clusters.length === 1) {
    const v = intervalsCluster(pieces, (p) => p.bbox.y, (p) => p.bbox.y + p.bbox.h, gapY);
    if (v.length > 1) { clusters = v; axis = 'vertical'; }
  }
  // too many clusters (e.g. letters with wide tracking) → merge back into one
  if (clusters.length > 3) { clusters = [pieces]; axis = 'single'; }

  const clusterInfo = clusters.map((group, ci) => {
    const box = unionBox(group.map((p) => p.bbox));
    const aspect = box.w / box.h;
    return { index: ci, box, aspect, count: group.length, group };
  });
  // role: icon = the most square-ish cluster when there are several
  if (clusterInfo.length > 1) {
    const iconC = [...clusterInfo].sort((a, b) => Math.abs(Math.log(a.aspect)) - Math.abs(Math.log(b.aspect)))[0];
    for (const c of clusterInfo) c.role = c === iconC && c.aspect < 2.2 ? 'icon' : 'text';
    if (!clusterInfo.some((c) => c.role === 'icon')) clusterInfo.forEach((c) => (c.role = 'text'));
  } else {
    clusterInfo[0].role = clusterInfo[0].aspect < 1.8 && clusterInfo[0].count < 12 ? 'icon' : 'mixed';
  }

  // 2) rows inside each cluster (text lines, tagline)
  for (const c of clusterInfo) {
    const maxH = Math.max(...c.group.map((p) => p.bbox.h));
    const small = c.group.filter((p) => p.bbox.h < maxH * 0.4);
    const big = c.group.filter((p) => p.bbox.h >= maxH * 0.4);
    // big pieces → lines by vertical center (robust to ascenders/descenders overlapping)
    let rows = intervalsCluster(big, (p) => p.cy, (p) => p.cy, maxH * 0.35).map((g) => ({ pieces: g, small: false }));
    if (c.role === 'icon') rows = [{ pieces: big, small: false }];
    const smallRows = intervalsCluster(small, (p) => p.bbox.y, (p) => p.bbox.y + p.bbox.h, maxH * 0.05);
    for (const sr of smallRows) {
      if (sr.length >= 3 && c.role !== 'icon') { rows.push({ pieces: sr, small: true }); continue; }
      // stray small pieces (i-dots, accents) join the nearest row
      for (const p of sr) {
        const cy = p.bbox.y + p.bbox.h / 2;
        let best = rows[0], bestD = Infinity;
        for (const r of rows) {
          const rb = unionBox(r.pieces.map((q) => q.bbox));
          const dd = cy < rb.y ? rb.y - cy : cy > rb.y + rb.h ? cy - rb.y - rb.h : 0;
          if (dd < bestD) { bestD = dd; best = r; }
        }
        if (best) best.pieces.push(p); else rows.push({ pieces: [p], small: true });
      }
    }
    rows.sort((a, b) => unionBox(a.pieces.map((p) => p.bbox)).y - unionBox(b.pieces.map((p) => p.bbox)).y);
    c.rows = rows.map((r, ri) => {
      const box = unionBox(r.pieces.map((p) => p.bbox));
      const role = c.role === 'icon' ? 'icon' : r.small ? 'tagline' : 'wordmark';
      r.pieces.forEach((p) => { p.cluster = c.index; p.row = ri; p.role = role; });
      return { index: ri, role, box, count: r.pieces.length };
    });
  }

  // 3) animation order: icon first (center → outward), then rows top→bottom, left→right
  const ordered = [];
  const clusterOrder = [...clusterInfo].sort((a, b) => (a.role === 'icon' ? -1 : b.role === 'icon' ? 1 : a.index - b.index));
  for (const c of clusterOrder) {
    for (const r of c.rows) {
      const ps = c.group.filter((p) => p.row === r.index);
      if (c.role === 'icon') {
        const cx = c.box.x + c.box.w / 2, cy = c.box.y + c.box.h / 2;
        ps.sort((a, b) => b.area - a.area || Math.hypot(a.cx - cx, a.cy - cy) - Math.hypot(b.cx - cx, b.cy - cy));
      } else ps.sort((a, b) => a.bbox.x - b.bbox.x);
      ordered.push(...ps);
    }
  }
  ordered.forEach((p, i) => (p.order = i));
  if (pieces.length > 400) warnings.push('many-pieces');

  return {
    axis,
    clusters: clusterInfo.map(({ group, ...rest }) => rest),
  };
}

// ---------- main ----------
export async function svgToManifest(svgText, { split = true } = {}) {
  const warnings = [];
  const root = await parse(svgText);
  const cssRules = [];
  const gradients = {};
  (function collect(n) {
    if (n.name === 'style') cssRules.push(...parseCss(n.children.map((c) => c.value || '').join('')));
    if (/Gradient$/.test(n.name) && n.attributes.id) {
      const stop = n.children.find((c) => c.name === 'stop');
      const sc = stop && (stop.attributes['stop-color'] || parseDecls(stop.attributes.style)['stop-color']);
      gradients[n.attributes.id] = normColor(sc) || '#000000';
    }
    n.children?.forEach(collect);
  })(root);

  const vb = (root.attributes.viewBox || `0 0 ${num(root.attributes.width, 100)} ${num(root.attributes.height, 100)}`)
    .split(/[\s,]+/).map(Number);

  const elements = [];
  function walk(node, style, matrix) {
    if (SKIP_TAGS.has(node.name)) return;
    if (node.name === 'text') { warnings.push('text-element'); return; }
    if (node.name === 'image') { warnings.push('embedded-image'); return; }
    if (node.name === 'use') { warnings.push('use-element'); return; }
    const own = {};
    for (const r of cssRules) if (matchSel(r.sel, node)) Object.assign(own, r.decls);
    for (const k of INHERITED) if (node.attributes[k] !== undefined) own[k] = node.attributes[k];
    Object.assign(own, parseDecls(node.attributes.style));
    const st = { ...style };
    for (const k of INHERITED) if (own[k] !== undefined) st[k] = own[k];
    if (own.opacity !== undefined) st.opacity = String((parseFloat(style.opacity ?? 1)) * parseFloat(own.opacity));
    const m = mul(matrix, parseTransform(node.attributes.transform));
    if (node.attributes.display === 'none' || own.display === 'none') return;
    if (SHAPE_TAGS.has(node.name)) {
      const d = shapeToD(node);
      if (d) elements.push({ d, style: st, matrix: m, tag: node.name, id: node.attributes.id });
      return;
    }
    node.children?.forEach((c) => walk(c, st, m));
  }
  walk(root, { fill: '#000000', opacity: '1' }, I);

  const pieces = [];
  elements.forEach((el, ei) => {
    let fill = normColor(el.style.fill);
    if (fill && fill.startsWith('url(')) {
      const id = fill.match(/#([^)'"]+)/)?.[1];
      fill = gradients[id] || '#000000';
      warnings.push('gradient-simplified');
    }
    let stroke = normColor(el.style.stroke);
    if (stroke && stroke.startsWith('url(')) stroke = gradients[stroke.match(/#([^)'"]+)/)?.[1]] || '#000000';
    if (stroke === 'none') stroke = null;
    if (fill === 'none') fill = null;
    if (!fill && !stroke) return;
    let abs;
    try {
      abs = serializeInstructions(transformInstructions(reduceInstructions(parsePath(el.d)), el.matrix));
    } catch (e) {
      warnings.push('bad-path');
      return;
    }
    const scale = Math.sqrt(Math.abs(el.matrix[0] * el.matrix[3] - el.matrix[1] * el.matrix[2]));
    const parts = split && fill ? splitIslands(abs) : [abs];
    parts.forEach((d, pi) => {
      const bbox = bboxOf(d);
      if (bbox.w * bbox.h === 0 && !stroke) return;
      pieces.push({
        id: `p${ei}_${pi}`,
        source: el.id || `${el.tag}${ei}`,
        d,
        fill,
        fillRule: el.style['fill-rule'] === 'evenodd' ? 'evenodd' : 'nonzero',
        stroke,
        strokeWidth: stroke ? parseFloat(el.style['stroke-width'] ?? 1) * scale : 0,
        opacity: parseFloat(el.style.opacity ?? 1) * parseFloat(el.style['fill-opacity'] ?? 1),
        bbox,
        cx: bbox.x + bbox.w / 2,
        cy: bbox.y + bbox.h / 2,
        area: polyArea(samplePolygon(d, 32)),
        length: getLength(d),
      });
    });
  });

  if (!pieces.length) throw new Error('NO_SHAPES');
  const logoBox = unionBox(pieces.map((p) => ({ x: p.bbox.x - p.strokeWidth / 2, y: p.bbox.y - p.strokeWidth / 2, w: p.bbox.w + p.strokeWidth, h: p.bbox.h + p.strokeWidth })));
  const layout = assignLayout(pieces, logoBox, warnings);

  // color summary weighted by area
  const colorArea = {};
  for (const p of pieces) {
    const c = p.fill || p.stroke;
    colorArea[c] = (colorArea[c] || 0) + (p.fill ? p.area : p.length * p.strokeWidth);
  }
  const total = Object.values(colorArea).reduce((a, b) => a + b, 0);
  const colors = Object.entries(colorArea)
    .map(([hex, a]) => ({ hex, share: +(a / total).toFixed(3), luminance: +luminance(hex).toFixed(3) }))
    .sort((a, b) => b.share - a.share);

  pieces.sort((a, b) => a.order - b.order);
  const round = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)));
  return round({
    version: 1,
    viewBox: vb,
    box: logoBox,
    aspect: logoBox.w / logoBox.h,
    layout,
    colors,
    pieceCount: pieces.length,
    warnings: [...new Set(warnings)],
    pieces: pieces.map((p) => ({ ...p, d: p.d.replace(/(\d+\.\d{3})\d+/g, '$1') })),
  });
}
