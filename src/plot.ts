// Minimal canvas plotting: lines, bars, hover crosshair + tooltip. Theme-aware via CSS variables.

export interface Series { name: string; x: number[]; y: number[]; slot?: number; dash?: boolean; kind?: 'line' | 'bar' | 'dot' }
export interface PlotOpts {
  title?: string; xLabel?: string; yLabel?: string; logX?: boolean; logY?: boolean;
  yMin?: number; yMax?: number; xMin?: number; xMax?: number; height?: number;
  xTicks?: { v: number; label: string }[]; fmt?: (v: number) => string;
}

const css = (el: Element, v: string) => getComputedStyle(el).getPropertyValue(v).trim() || '#888';

export class Plot {
  canvas: HTMLCanvasElement;
  tip: HTMLDivElement;
  series: Series[] = [];
  opts: PlotOpts = {};
  private box = { l: 52, r: 12, t: 22, b: 34 };
  private sx = (v: number) => v; private sy = (v: number) => v;
  private hoverX: number | null = null;

  constructor(public host: HTMLElement, height = 240) {
    host.classList.add('plot');
    this.canvas = document.createElement('canvas');
    this.canvas.style.height = height + 'px';
    this.tip = document.createElement('div');
    this.tip.className = 'tip';
    host.append(this.canvas, this.tip);
    const move = (e: PointerEvent) => { const r = this.canvas.getBoundingClientRect(); this.hoverX = e.clientX - r.left; this.draw(); };
    this.canvas.addEventListener('pointermove', move);
    this.canvas.addEventListener('pointerdown', move);
    this.canvas.addEventListener('pointerleave', () => { this.hoverX = null; this.tip.style.opacity = '0'; this.draw(); });
    new ResizeObserver(() => this.draw()).observe(host);
  }

  set(series: Series[], opts: PlotOpts = {}) { this.series = series; this.opts = opts; this.draw(); }

  draw() {
    const c = this.canvas, dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    c.width = W * dpr; c.height = H * dpr;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const o = this.opts, b = this.box;
    const named = this.series.filter((s) => s.name.trim());
    b.t = o.title && named.length >= 2 ? 36 : 22;
    const tx = (v: number) => (o.logX ? Math.log10(v) : v), ty = (v: number) => (o.logY ? Math.log10(Math.max(v, 1e-300)) : v);
    const xs = this.series.flatMap((s) => s.x.map(tx)).filter(Number.isFinite);
    const ys = this.series.flatMap((s) => s.y.map(ty)).filter(Number.isFinite);
    if (!xs.length) return;
    let x0 = o.xMin !== undefined ? tx(o.xMin) : Math.min(...xs), x1 = o.xMax !== undefined ? tx(o.xMax) : Math.max(...xs);
    let y0 = o.yMin !== undefined ? ty(o.yMin) : Math.min(...ys), y1 = o.yMax !== undefined ? ty(o.yMax) : Math.max(...ys);
    if (this.series.some((s) => s.kind === 'bar')) { y0 = Math.min(0, y0); x0 -= 0.6; x1 += 0.6; }
    if (x1 === x0) x1 = x0 + 1;
    if (y1 === y0) { y1 += 1; y0 -= 1; }
    const pad = (y1 - y0) * 0.06; if (o.yMin === undefined) y0 -= pad; if (o.yMax === undefined) y1 += pad;
    const pw = W - b.l - b.r, ph = H - b.t - b.b;
    this.sx = (v) => b.l + ((tx(v) - x0) / (x1 - x0)) * pw;
    this.sy = (v) => b.t + ph - ((ty(v) - y0) / (y1 - y0)) * ph;
    const ink = css(c, '--text-secondary'), grid = css(c, '--grid'), txt = css(c, '--text-primary');
    g.font = '11px system-ui, sans-serif';
    // grid + ticks
    g.strokeStyle = grid; g.fillStyle = ink; g.lineWidth = 1;
    const fmt = o.fmt ?? ((v: number) => (Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0) ? v.toExponential(0) : +v.toFixed(3) + ''));
    for (let i = 0; i <= 4; i++) {
      const yv = y0 + ((y1 - y0) * i) / 4, py = b.t + ph - (ph * i) / 4;
      g.beginPath(); g.moveTo(b.l, py); g.lineTo(W - b.r, py); g.stroke();
      g.textAlign = 'right'; g.fillText(fmt(o.logY ? Math.pow(10, yv) : yv), b.l - 4, py + 4);
    }
    g.textAlign = 'center';
    const xt = o.xTicks ?? Array.from({ length: 5 }, (_, i) => { const v = x0 + ((x1 - x0) * i) / 4; const r = o.logX ? Math.pow(10, v) : v; return { v: r, label: fmt(r) }; });
    for (const t of xt) g.fillText(t.label, this.sx(t.v), H - b.b + 14);
    if (o.xLabel) g.fillText(o.xLabel, b.l + pw / 2, H - 4);
    if (o.yLabel) { g.save(); g.translate(11, b.t + ph / 2); g.rotate(-Math.PI / 2); g.fillText(o.yLabel, 0, 0); g.restore(); }
    if (o.title) { g.fillStyle = txt; g.textAlign = 'left'; g.font = '600 12px system-ui, sans-serif'; g.fillText(o.title, b.l, 13); g.font = '11px system-ui, sans-serif'; }
    // zero line
    if (y0 < 0 && y1 > 0 && !o.logY) { g.strokeStyle = ink; g.beginPath(); g.moveTo(b.l, this.sy(0)); g.lineTo(W - b.r, this.sy(0)); g.stroke(); }
    // series
    g.save(); g.beginPath(); g.rect(b.l, b.t, pw, ph); g.clip();
    const nb = this.series.filter((s) => s.kind === 'bar').length;
    let bi = 0;
    for (const s of this.series) {
      const col = css(c, `--series-${s.slot ?? 1}`);
      if (s.kind === 'bar') {
        const bw = Math.max(3, (pw / Math.max(1, s.x.length + 1)) * 0.7 / nb);
        g.fillStyle = col;
        s.x.forEach((xv, i) => {
          const px = this.sx(xv) - (bw * nb) / 2 + bi * bw + 1, top = this.sy(Math.max(0, s.y[i])), base = this.sy(Math.min(0, s.y[i]) || (o.logY ? 1e-300 : 0));
          const h = Math.max(1, Math.abs(base - top));
          g.beginPath(); (g as CanvasRenderingContext2D & { roundRect?: (...a: number[]) => void }).roundRect?.(px, Math.min(top, base), bw - 2, h, [4, 4, 0, 0]) ?? g.rect(px, Math.min(top, base), bw - 2, h); g.fill();
        });
        bi++;
      } else if (s.kind === 'dot') {
        g.fillStyle = col; g.strokeStyle = css(c, '--surface-1'); g.lineWidth = 2;
        s.x.forEach((xv, i) => { g.beginPath(); g.arc(this.sx(xv), this.sy(s.y[i]), 4.5, 0, 7); g.fill(); g.stroke(); });
      } else {
        g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(s.dash ? [5, 4] : []);
        g.beginPath(); let started = false;
        s.x.forEach((xv, i) => { const py = this.sy(s.y[i]); if (!Number.isFinite(py)) { started = false; return; } started ? g.lineTo(this.sx(xv), py) : g.moveTo(this.sx(xv), py); started = true; });
        g.stroke(); g.setLineDash([]);
      }
    }
    g.restore();
    // legend (>=2 series)
    if (named.length >= 2) {
      const ly = o.title ? 28 : 13;
      let lx = W - b.r; g.textAlign = 'right';
      for (const s of [...named].reverse()) {
        const w = g.measureText(s.name).width;
        g.fillStyle = txt; g.fillText(s.name, lx, ly);
        g.fillStyle = css(c, `--series-${s.slot ?? 1}`); g.fillRect(lx - w - 14, ly - 7, 10, s.kind === 'line' || !s.kind ? 3 : 8);
        lx -= w + 24;
      }
    }
    // hover
    if (this.hoverX !== null && this.hoverX > b.l && this.hoverX < W - b.r) {
      const hx = this.hoverX;
      g.strokeStyle = ink; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(hx, b.t); g.lineTo(hx, b.t + ph); g.stroke(); g.setLineDash([]);
      const rows: string[] = [];
      let xr = '';
      for (const s of this.series) {
        if (!s.x.length || !s.name.trim()) continue;
        let bestI = 0, bd = Infinity;
        s.x.forEach((xv, i) => { const d = Math.abs(this.sx(xv) - hx); if (d < bd) { bd = d; bestI = i; } });
        xr = fmt(s.x[bestI]);
        g.fillStyle = css(c, `--series-${s.slot ?? 1}`); g.beginPath(); g.arc(this.sx(s.x[bestI]), this.sy(s.y[bestI]), 4, 0, 7); g.fill();
        rows.push(`<span class="sw" style="background:var(--series-${s.slot ?? 1})"></span>${s.name}: <b>${fmt(s.y[bestI])}</b>`);
      }
      this.tip.innerHTML = `<div>${o.xLabel ?? 'x'} = ${xr}</div>${rows.join('<br>')}`;
      this.tip.style.opacity = '1';
      const tw = this.tip.offsetWidth;
      this.tip.style.left = Math.min(W - tw - 4, Math.max(4, hx + 10)) + 'px';
      this.tip.style.top = b.t + 'px';
    }
  }
}
