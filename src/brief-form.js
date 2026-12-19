const root = document.getElementById('hatscreenprint');
const form = root.querySelector('.hat-form');
const steps = [...form.querySelectorAll('.hat-step')];
const choices = [...form.querySelectorAll('.hat-options button')];
const progress = root.querySelector('.hat-progress');
const draftLink = form.querySelector('.draft-link');
let step = 0;

function showStep(index) {
  step = index;
  steps.forEach((panel, i) => panel.hidden = i !== step);
  root.querySelector('.hat-screenprint').dataset.print = step;
  progress.hidden = step === 0 || step === 6;
  form.querySelector('.hat-actions').hidden = progress.hidden;
  root.querySelector('.hat-count').textContent = '0' + step + ' / 05';
  root.querySelector('.hat-track div').style.width = step * 20 + '%';
  form.querySelector('.hat-next-label').textContent = step === 5 ? 'Open email draft' : 'Continue';
  const front = root.querySelector('.hat-front');
  front.classList.remove('card-advance');
  void front.offsetWidth;
  front.classList.add('card-advance');
  const target = steps[step].querySelector('input, textarea, button, a');
  target.focus({preventScroll: true});
  if (front.getBoundingClientRect().top < 80) {
    front.scrollIntoView({block:'center'});
  }
}

function openDraft() {
  const data = new FormData(form);
  const name = data.get('name');
  const services = choices.filter(button => button.getAttribute('aria-pressed') === 'true').map(button => button.textContent);
  const subject = 'Project enquiry from ' + name;
  const body = [
    'Name: ' + name,
    'Email: ' + data.get('email'),
    'Company: ' + (data.get('company') || '—'),
    'Services: ' + (services.join(', ') || 'Not sure yet'),
    '',
    'Enquiry:',
    data.get('message'),
  ].join('\n');
  const draftUrl = 'mailto:hello@howaboutthat.in?subject='
    + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

  draftLink.href = draftUrl;
  showStep(6);
  window.location.href = draftUrl;
}

form.querySelector('[data-next]').addEventListener('click', () => showStep(1));
form.querySelector('[data-edit]').addEventListener('click', () => showStep(5));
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
  if (step === 5) openDraft();
  else showStep(step + 1);
});
