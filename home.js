const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const picker = document.querySelector('.picker');
const choices = picker.querySelectorAll('button');
const phones = [...document.querySelectorAll('.phone')];
const caption = document.getElementById('caption');
document.getElementById('today').dataset.caption = caption.textContent;

function animate(element, frames, duration, delay = 0, id = '') {
  if (reducedMotion.matches) return;
  element.animate(frames, {
    id, duration, delay, easing: 'cubic-bezier(.2,.78,.2,1)', fill: 'backwards'
  });
}

function reveal(element, delay = 0, distance = 10, duration = 650) {
  animate(element, [
    { opacity: 0.4, translate: '0 ' + distance + 'px' },
    { opacity: 1, translate: '0 0' }
  ], duration, delay);
}

function underline() {
  const active = picker.querySelector('[aria-pressed="true"]');
  picker.style.setProperty('--width', active.offsetWidth + 'px');
  picker.style.setProperty('--left', active.offsetLeft + 'px');
}

function selectScreen(selected) {
  if (selected.getAttribute('aria-pressed') === 'true') return;
  const center = phones.indexOf(selected);
  phones.forEach((phone, index) => {
    phone.getAnimations().forEach(animation => {
      if (animation.id === 'fan') animation.cancel();
    });
    phone.dataset.pos = (index - center + 1 + phones.length) % phones.length;
    phone.setAttribute('aria-pressed', phone === selected);
  });
  choices.forEach(choice => {
    choice.setAttribute('aria-pressed', choice.getAttribute('aria-controls') === selected.id);
  });
  caption.textContent = selected.dataset.caption;
  underline();
  reveal(caption, 0, 7, 430);
}

phones.forEach(phone => phone.addEventListener('click', () => selectScreen(phone)));
choices.forEach(choice => {
  const phone = document.getElementById(choice.getAttribute('aria-controls'));
  choice.addEventListener('click', () => selectScreen(phone));
});
underline();
new ResizeObserver(underline).observe(picker);
requestAnimationFrame(() => picker.classList.add('ready'));

const [remove, add] = document.querySelectorAll('.control button');
const count = document.querySelector('.control b');
const verdict = document.querySelector('.verdict');
const target = verdict.querySelector('strong');
const reason = verdict.querySelector('p');
const startingTarget = target.textContent;
const startingReason = reason.textContent;
let reps = 7;

function changeReps(delta) {
  reps += delta;
  remove.disabled = reps <= 5;
  add.disabled = reps >= 9;
  count.textContent = reps + ' reps';
  reveal(count, 0, delta * 7, 300);

  const previous = reason.textContent;
  if (reps >= 8) {
    target.textContent = 'Add weight next time.';
    reason.textContent = 'You reached 8 reps on every set. Increase the weight and start again at 6 reps.';
  } else {
    target.textContent = startingTarget;
    reason.textContent = reps < 6
      ? 'One set fell short. Try the same weight again before going lighter.'
      : startingReason;
  }
  if (previous !== reason.textContent) reveal(verdict, 0, 9, 480);
}

remove.addEventListener('click', () => changeReps(-1));
add.addEventListener('click', () => changeReps(1));

function fanPhones() {
  phones.forEach(phone => {
    const side = Number(phone.dataset.pos) - 1;
    const start = side ? (-side * 9) + 'cqw 4cqw' : '0 3cqw';
    animate(phone, [
      { translate: start, rotate: (-side * 8) + 'deg' },
      { translate: '0 0', rotate: '0deg' }
    ], side ? 1100 : 800, side ? 100 : 0, 'fan');
  });
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const element = entry.target;
    observer.unobserve(element);
    if (element.matches('.rack')) {
      fanPhones();
    } else if (element.matches('.ledger')) {
      [...element.children].forEach((line, index) => reveal(line, index * 75));
    } else {
      reveal(element);
    }
  }
}, { threshold: 0.1 });

document.querySelectorAll('.tour h2, .rack, .progression > div, .finish h2')
  .forEach(element => observer.observe(element));
document.querySelectorAll('.editorial > :not(.actions), .actions .buy')
  .forEach((element, index) => reveal(element, index * 85, 12, 840));
