const select = selector => document.querySelector(selector);
const desktop = matchMedia('(min-width:768px) and (prefers-reduced-motion:no-preference)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const frame = select('.frame');
const steps = [...document.querySelectorAll('article')];
const photos = steps.map(step => frame.appendChild(step.querySelector('figure').cloneNode(true)));
document.body.classList.add('ready');

const hero = select('.hero');
const historyBlock = select('.history');
const mug = select('.float img');
const art = select('.art img');
const progress = select('#progress');
let previous = -1;
function render() {
  if (reduced.matches) return;
  progress.style.transform = 'scaleX(' + scrollY / (document.documentElement.scrollHeight - innerHeight) + ')';
  if (!desktop.matches) return;
  const bounds = historyBlock.getBoundingClientRect();
  const fraction = Math.min(1, scrollY / bounds.height);
  art.style.transform = 'translateY(' + Math.min(hero.offsetHeight, scrollY) * .07 + 'px)';
  mug.style.transform = 'perspective(600px) translateY(' + Math.sin(fraction * 15) * 12 + 'px) rotateY(' + (fraction * 70 - 35) + 'deg) rotate(' + (fraction * 42 - 14) + 'deg)';
  const active = steps.reduce((index, step, i) =>
    step.getBoundingClientRect().top < innerHeight / 2 ? i : index, 0);
  if (active !== previous) {
    photos.forEach((photo, i) => photo.classList.toggle('hidden', i > active));
    previous = active;
  }
}
function layout() {
  historyBlock.style.setProperty('--hero', hero.offsetHeight + 'px');
  art.style.transform = '';
  render();
}
new ResizeObserver(layout).observe(hero);
desktop.addEventListener('change', layout);
reduced.addEventListener('change', layout);
addEventListener('resize', layout);
addEventListener('scroll', render, {passive:true});
layout();

const call = select('.call');
const hover = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
call.addEventListener('pointermove', event => {
  if (hover.matches) {
    const box = call.getBoundingClientRect();
    call.style.transform = 'translate(' + (event.clientX - box.left - box.width/2)*.05 + 'px,' +
      (event.clientY - box.top - box.height/2)*.12 + 'px)';
  }
});
call.addEventListener('pointerleave', () => call.style.transform = '');

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!reduced.matches) entry.target.animate([{opacity:.3},{opacity:1}], {duration:240,easing:'ease-out'});
    reveal.unobserve(entry.target);
  }
});
document.querySelectorAll('#food h2, .news h2').forEach(title => reveal.observe(title));
