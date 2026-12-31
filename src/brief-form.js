const root = document.getElementById('hatscreenprint');
const form = root.querySelector('.hat-form');
const steps = [...form.querySelectorAll('.hat-step')];
const choices = [...form.querySelectorAll('.hat-options button')];
const progress = root.querySelector('.hat-progress');
let sending = false;
let previousPayload;
let requestId;
const trackedRequests = new Set();
let step = 0;
const starCanvas = root.querySelector('#brief-star');
const starContext = starCanvas.getContext('2d');
const starColor = getComputedStyle(root).getPropertyValue('--brief-red').trim() || '#ff0004';
const starOutline = [
  [111, 297], [129, 227], [75, 201], [133, 174], [102, 80],
  [183, 117], [222, 55], [244, 135], [325, 92], [295, 174],
  [351, 212], [272, 239], [304, 307], [228, 277], [192, 348],
  [163, 281], [111, 297],
];
const starSegments = starOutline.slice(1).map((end, index) => {
  const start = starOutline[index];
  return { start, end, length: Math.hypot(end[0] - start[0], end[1] - start[1]) };
});
const starLength = starSegments.reduce((sum, segment) => sum + segment.length, 0);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let starProgress = 0.07;
let starAnimation = 0;

function drawStar(progress) {
  if (!starContext) return;
  const ctx = starContext;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 400, 400);
  ctx.strokeStyle = starColor;
  ctx.lineWidth = 19;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 3;
  ctx.beginPath();
  ctx.moveTo(...starOutline[0]);

  let remaining = starLength * progress;
  for (const { start, end, length } of starSegments) {
    if (remaining >= length) {
      ctx.lineTo(...end);
      remaining -= length;
    } else {
      const fraction = Math.max(0, remaining / length);
      ctx.lineTo(
        start[0] + (end[0] - start[0]) * fraction,
        start[1] + (end[1] - start[1]) * fraction
      );
      break;
    }
  }

  if (progress === 1) ctx.closePath();
  ctx.stroke();
}

function advanceStar(index) {
  const target = index === 0 ? 0.07 : Math.min(index, 5) / 5;
  cancelAnimationFrame(starAnimation);

  if (reducedMotion.matches || target === starProgress) {
    starProgress = target;
    drawStar(target);
    return;
  }

  const from = starProgress;
  const start = performance.now();
  const duration = 640;

  function animate(now) {
    const elapsed = Math.min((now - start) / duration, 1);
    const eased = elapsed * elapsed * (3 - 2 * elapsed);
    starProgress = elapsed === 1 ? target : from + (target - from) * eased;
    drawStar(starProgress);
    if (elapsed < 1) starAnimation = requestAnimationFrame(animate);
  }

  starAnimation = requestAnimationFrame(animate);
}

drawStar(starProgress);

function showStep(index) {
  step = index;
  steps.forEach((panel, i) => panel.hidden = i !== step);
  advanceStar(step);
  progress.hidden = step === 0 || step === 6;
  form.querySelector('.hat-actions').hidden = progress.hidden;
  root.querySelector('.hat-count').textContent = '0' + step + ' / 05';
  root.querySelector('.hat-track div').style.width = step * 20 + '%';
  form.querySelector('.hat-next-label').textContent = step === 5 ? 'Over to you, HAT!' : 'Continue';
  const front = root.querySelector('.hat-front');
  steps[step].classList.remove('hat-enter');
  void steps[step].offsetWidth;
  steps[step].classList.add('hat-enter');
  const target = steps[step].querySelector('input, textarea, button, a, [tabindex]');
  target.focus({preventScroll: true});
  const bounds = front.getBoundingClientRect();
  if (bounds.top < 80 || bounds.bottom > window.innerHeight) {
    front.scrollIntoView({block:'center'});
  }
}

// A mobile keyboard can shrink the visual viewport after focus has moved.
window.visualViewport?.addEventListener('resize', () => {
  const field = document.activeElement;
  if (!form.contains(field) || !field.matches('input, textarea')) return;
  const bounds = field.getBoundingClientRect();
  const viewport = window.visualViewport;
  const bottom = viewport.offsetTop + viewport.height;
  const actions = form.querySelector('.hat-actions').getBoundingClientRect();
  if (bounds.top < viewport.offsetTop || bounds.bottom > bottom) {
    field.scrollIntoView({block: 'center', behavior: 'instant'});
  } else if (actions.bottom > bottom && actions.bottom - bounds.top + 96 < viewport.height) {
    // Bring Continue into view only if the field will stay below the header.
    window.scrollBy({top: actions.bottom - bottom + 12, behavior: 'instant'});
  }
});

async function sendBrief() {
  if (sending) return;
  const data = Object.fromEntries(new FormData(form));
  data.services = choices.filter(button => button.getAttribute('aria-pressed') === 'true').map(button => button.textContent);
  const payload = JSON.stringify(data);
  if (payload !== previousPayload) {
    requestId = crypto.randomUUID();
    previousPayload = payload;
  }
  const error = form.querySelector('[data-send-error]');
  const controls = form.querySelectorAll('.hat-actions button, #hat-email');
  sending = true;
  controls.forEach(control => control.disabled = true);
  error.hidden = true;
  const label = form.querySelector('.hat-next-label');
  label.textContent = 'Sending…';
  try {
    const response = await fetch('/api/brief', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({...data, requestId})
    });
    if (!response.ok || !(await response.json()).sent) throw new Error('Send failed');
    if (!trackedRequests.has(requestId)) {
      trackedRequests.add(requestId);
      window.HATAnalytics?.track('brief_step_complete', { step_number: 5 });
      window.HATAnalytics?.track('generate_lead', { contact_method: 'brief' });
    }
    showStep(6);
  } catch {
    window.HATAnalytics?.track('brief_error', { error_category: 'submission_failed' });
    error.hidden = false;
  } finally {
    controls.forEach(control => control.disabled = false);
    label.textContent = 'Over to you, HAT!';
    sending = false;
  }
}

form.querySelector('[data-next]').addEventListener('click', () => {
  window.HATAnalytics?.track('brief_start');
  showStep(1);
});
form.querySelector('.hat-actions .hat-back').addEventListener('click', () => showStep(step - 1));
for (const button of choices) {
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true');
  });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (step < 1 || step > 5) return;
  const field = steps[step].querySelector('input, textarea');
  if (field) {
    field.value = field.value.trim();
    if (!field.reportValidity()) return;
  }
  if (step === 5) sendBrief();
  else {
    window.HATAnalytics?.track('brief_step_complete', { step_number: step });
    showStep(step + 1);
  }
});
