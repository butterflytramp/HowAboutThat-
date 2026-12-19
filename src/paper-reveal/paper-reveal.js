/*
 * PaperReveal: plays a pre-rendered frame sequence on a <canvas>, driven by form step.
 * Step 0 = crumpled paper, step 5 = opened flat with all the text written.
 * The paper is a cut star throughout. Each step is 30 frames. Going back plays in reverse.
 */
(function (root) {
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function PaperReveal(canvas, options) {
    var o = options || {};
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.path = o.path || 'frames/f_{n}.webp';   // {n} becomes 000, 001, ...
    this.steps = o.steps || 5;
    this.framesPerStep = o.framesPerStep || 30;
    this.total = this.steps * this.framesPerStep + 1;
    this.fps = o.fps || 40;                       // playback speed in frames per second
    this.size = o.size || 800;                    // matches the exported frame size
    canvas.width = canvas.height = this.size;
    this.frames = new Array(this.total);
    this.cur = 0;
    this.target = 0;
    this._raf = 0;
    this._last = 0;
    this._shown = -1;
    this.reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var self = this;
    this.ready = this._load().then(function () { self._draw(Math.round(self.cur)); });
  }

  PaperReveal.prototype._url = function (i) {
    return this.path.replace('{n}', String(i).padStart(3, '0'));
  };

  PaperReveal.prototype._loadOne = function (i) {
    var self = this;
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { self.frames[i] = img; resolve(); };
      img.onerror = function () { resolve(); };
      img.src = self._url(i);
    });
  };

  // Frame 0 first, then the frame at the end of each step, then everything else.
  PaperReveal.prototype._load = function () {
    var self = this, order = [0], seen = { 0: true }, i;
    for (i = 1; i <= this.steps; i++) { var k = i * this.framesPerStep; order.push(k); seen[k] = true; }
    for (i = 0; i < this.total; i++) if (!seen[i]) order.push(i);
    var idx = 0, workers = [];
    function next() {
      if (idx >= order.length) return Promise.resolve();
      var n = order[idx++];
      return self._loadOne(n).then(function () {
        if (Math.abs(n - self.cur) < 1) self._draw(n);
        return next();
      });
    }
    return self._loadOne(0).then(function () {
      self._draw(0);
      idx = 1;
      for (var w = 0; w < 6; w++) workers.push(next());
      return Promise.all(workers);
    });
  };

  PaperReveal.prototype._frameAt = function (i) {
    if (this.frames[i]) return this.frames[i];
    var d, a, b;
    for (d = 1; d < this.total; d++) {
      a = this.frames[i - d]; if (a) return a;
      b = this.frames[i + d]; if (b) return b;
    }
    return null;
  };

  PaperReveal.prototype._draw = function (i) {
    var img = this._frameAt(clamp(i, 0, this.total - 1));
    if (!img || i === this._shown && this.frames[i]) return;
    this.ctx.clearRect(0, 0, this.size, this.size);
    this.ctx.drawImage(img, 0, 0, this.size, this.size);
    if (this.frames[i]) this._shown = i;
  };

  PaperReveal.prototype._tick = function (ts) {
    var self = this;
    var dt = this._last ? (ts - this._last) / 1000 : 0;
    this._last = ts;
    var diff = this.target - this.cur;
    var stepSize = this.fps * Math.min(dt, 0.05);
    if (Math.abs(diff) <= stepSize) this.cur = this.target;
    else this.cur += Math.sign(diff) * stepSize;
    this._draw(Math.round(this.cur));
    if (this.cur !== this.target) this._raf = root.requestAnimationFrame(function (t) { self._tick(t); });
    else { this._raf = 0; this._last = 0; }
  };

  // Move to a form step (0 to 5). Plays forward or backward.
  PaperReveal.prototype.goToStep = function (step) {
    var self = this;
    this.target = clamp(step, 0, this.steps) * this.framesPerStep;
    if (this.reduced) { this.cur = this.target; this._draw(Math.round(this.cur)); return; }
    if (!this._raf) this._raf = root.requestAnimationFrame(function (t) { self._tick(t); });
  };

  // Jump with no animation, for restoring a saved step on page load.
  PaperReveal.prototype.setStep = function (step) {
    this.cur = this.target = clamp(step, 0, this.steps) * this.framesPerStep;
    this._draw(Math.round(this.cur));
  };

  // Scrub with a 0 to 1 value, for scroll-linked use.
  PaperReveal.prototype.setProgress = function (p) {
    this.cur = this.target = clamp(p, 0, 1) * (this.total - 1);
    this._draw(Math.round(this.cur));
  };

  PaperReveal.prototype.destroy = function () {
    if (this._raf) root.cancelAnimationFrame(this._raf);
    this._raf = 0;
  };

  root.PaperReveal = PaperReveal;
  if (typeof module !== 'undefined' && module.exports) module.exports = PaperReveal;
})(typeof window !== 'undefined' ? window : this);
