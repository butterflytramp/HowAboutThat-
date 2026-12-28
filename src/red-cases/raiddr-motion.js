// Coordinates follow the 660-unit-wide artwork. Only the changing UI is painted.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - (1 - clamp(x)) ** 3;
  function panel(c, x, y, w, h, radius, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, radius);
    c.fill();
  }

  function timeline(c, t) {
    const drag = ease((t - 1100) / 1100);
    const x = 218 + 72 * drag;
    const y = 202;
    c.globalAlpha = ease(t / 450) * (1 - ease((t - 5300) / 600));
    c.shadowColor = '#16105222';
    c.shadowBlur = 14;
    panel(c, x, y, 110, 10, 5, 'white');
    c.shadowBlur = 0;
    panel(c, x + 3, y + 3, 4, 4, 2, '#6737ed');
    c.fillStyle = '#261565';
    c.font = 'bold 4px Arial';
    c.fillText('Site inspection', x + 10, y + 6.5);
    c.globalAlpha *= 1 - ease((t - 2400) / 500);
    panel(c, x + 87, y - 6, 22, 22, 11, '#6737ed33');
    panel(c, x + 94, y + 1, 8, 8, 4, '#6737ed');
  }

  function login(c, t) {
    const fade = 1 - ease((t - 4900) / 600);
    c.globalAlpha = fade * ease(t / 450);
    panel(c, 276, 201, 109, 13, 7, '#f4f6f7');
    c.strokeStyle = '#6044ff';
    c.lineWidth = .6;
    c.stroke();
    const count = Math.floor(clamp((t - 500) / 1800) * 9);
    for (let i = 0; i < count; i++) panel(c, 283 + i * 4, 206, 2.6, 2.6, 1.3, '#191453');
    if (t < 2700 && t % 800 < 480) panel(c, 283 + count * 4, 204, .6, 7, 0, '#6044ff');
    if (t < 2700) return;
    c.globalAlpha = fade * ease((t - 2700) / 200);
    const gradient = c.createLinearGradient(276, 0, 385, 0);
    gradient.addColorStop(0, '#902ee7');
    gradient.addColorStop(1, '#3354ef');
    panel(c, 275.5, 225.5, 110, 11.5, 6, gradient);
    c.strokeStyle = 'white';
    c.lineWidth = 1;
    c.beginPath();
    if (t < 4050) {
      const angle = (t - 2700) / 115;
      c.arc(330, 231, 3, angle, angle + 4.5);
    } else {
      c.moveTo(326, 231);
      c.lineTo(329, 234);
      c.lineTo(335, 228);
    }
    c.stroke();
  }

  function dashboard(c, t) {
    const progress = ease(Math.min(t / 2200, (6200 - t) / 900));
    // Keep the original Week label and use one type treatment for every value, including the hold.
    c.fillStyle = '#f4f6f7';
    c.fillRect(157, 201, 61, 25);
    c.fillStyle = '#0b0645';
    c.font = '600 18px Arial';
    c.fillText(Math.round(11 * progress) + '/20', 160, 221);
    if (progress === 1) return;
    c.fillStyle = '#f4f6f7';
    for (const [x,y,delay] of [[231.5,106.5,0],[511.5,215.5,350]]) {
      const start = ease(Math.min((t-delay)/1750, (6200-t)/900)) * 2 * Math.PI - Math.PI/2;
      c.beginPath();
      c.moveTo(x,y);
      c.arc(x,y,35,start,Math.PI*1.5);
      c.fill();
    }
    panel(c, 109 + 152 * progress, 234, 197 - 152 * progress, 6, 3, '#e0e2e5');
  }

  for (const [id, draw, duration] of [['timeline',timeline,6600], ['login',login,6200], ['dashboard',dashboard,6200]]) {
    const figure = document.getElementById(id);
    const img = figure.querySelector('img');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText = 'position:absolute;pointer-events:none';
    figure.style.position = 'relative';
    figure.append(canvas);
    const c = canvas.getContext('2d');
    let frame, visible = false, start;
    function paint(now) {
      start ??= now;
      c.clearRect(0, 0, 660, 460);
      draw(c, (now - start) % duration);
      frame = requestAnimationFrame(paint);
    }
    function update() {
      cancelAnimationFrame(frame);
      canvas.hidden = reduced.matches || !visible;
      if (canvas.hidden) return;
      const artRatio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
      const w = Math.min(img.clientWidth, img.clientHeight * artRatio);
      const h = w / artRatio;
      Object.assign(canvas.style, {left: (img.offsetLeft + (img.clientWidth - w)/2)+'px', top: (img.offsetTop + (img.clientHeight - h)/2)+'px', width:w+'px', height:h+'px'});
      canvas.width = Math.round(w * devicePixelRatio);
      canvas.height = Math.round(h * devicePixelRatio);
      c.scale(canvas.width / 660, canvas.height / Math.round(660 / artRatio));
      start = undefined;
      frame = requestAnimationFrame(paint);
    }
    new ResizeObserver(update).observe(img);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, {threshold: .2}).observe(figure);
    reduced.addEventListener('change', update);
  }
})();
