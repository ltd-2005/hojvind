// Runs in the page before any script: makes every canvas refuse WebGL, as a browser without it would.
export const noGL = () => { for (const C of [HTMLCanvasElement, self.OffscreenCanvas].filter(Boolean)) { const g = C.prototype.getContext; C.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; } };
