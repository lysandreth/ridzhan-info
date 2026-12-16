'use strict';

const $ = (selector, context = document) => context.querySelector(selector);
const findAll = (selector, context = document) => [...context.querySelectorAll(selector)];

const navigation = $('#navigation');
const menu = $('.menu');
const header = $('.site-header');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
  $('use', menu).setAttribute('href', open ? '#icon-close' : '#icon-menu');
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const themeButton = $('#theme-toggle');
const themeColor = $('meta[name="theme-color"]');

function updateThemeControl() {
  const theme = document.documentElement.dataset.theme;
  const dark = theme ? theme === 'dark' : systemTheme.matches;
  const label = dark ? 'Kun rejimiga o‘tish' : 'Tun rejimiga o‘tish';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  $('use', themeButton).setAttribute('href', dark ? '#icon-sun' : '#icon-moon');
  themeColor.content = dark ? '#111113' : '#ffffff';
}

updateThemeControl();
systemTheme.addEventListener('change', updateThemeControl);
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme;
  const dark = theme ? theme === 'dark' : systemTheme.matches;
  const next = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('ridzhan-theme', next); } catch {}
  updateThemeControl();
});

const motion = matchMedia('(prefers-reduced-motion: no-preference)');

for (const module of findAll('.module')) {
  const steps = findAll('.module-step', module);
  const records = findAll('.demo-record', module);
  const progress = findAll('.demo-track i', module);
  const contextGroups = findAll('.mini-flow, .sample-kanban', module);
  const count = $('.step-count', module);
  const nextButton = $('.demo-next', module);
  let current = -1;
  let transition;

  function chooseStep(index) {
    if (index === current) return;
    const shouldAnimate = current !== -1 && motion.matches;
    current = index;
    steps.forEach((step, position) => step.setAttribute('aria-pressed', String(position === index)));
    records.forEach((record, position) => { record.hidden = position !== index; });
    progress.forEach((point, position) => point.classList.toggle('on', position <= index));
    for (const group of contextGroups) {
      [...group.children].forEach((step, position) => step.classList.toggle('active', position === index));
    }
    count.textContent = (index + 1) + ' / ' + steps.length;
    const nextLabel = index === steps.length - 1 ? 'Boshidan ko‘rish' : 'Keyingi qadam';
    nextButton.firstChild.textContent = nextLabel + ' ';
    transition?.cancel();
    if (shouldAnimate) {
      transition = records[index].animate([
        { opacity: 0.45, transform: 'translateY(7px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 250, easing: 'cubic-bezier(.2,.66,.29,1)' });
    }
  }

  steps.forEach((step, index) => step.addEventListener('click', () => chooseStep(index)));
  nextButton.addEventListener('click', () => chooseStep((current + 1) % steps.length));
  chooseStep(0);
}

const search = $('#faq-search');
const questions = findAll('#faq-list details');
const resultCount = $('#result-count');
const noResults = $('#faq-empty');
const normalize = (value) => value.toLocaleLowerCase().replace(/[‘’ʻʼ`']/g, '').trim();

search.addEventListener('input', () => {
  const query = normalize(search.value);
  let count = 0;
  for (const question of questions) {
    question.hidden = !normalize(question.textContent).includes(query);
    if (!question.hidden) count += 1;
  }
  noResults.hidden = count > 0;
  resultCount.textContent = query ? count + ' ta mos savol' : '';
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !$('#quote-dialog').open) {
    event.preventDefault();
    search.focus();
  }
});

const config = window.RIDZHAN_CONFIG || {};
const allowedContactProtocols = new Set(['https:', 'mailto:', 'tel:']);
for (const link of findAll('[data-contact]')) {
  try {
    const url = new URL(config.contacts?.[link.dataset.contact]);
    if (allowedContactProtocols.has(url.protocol)) link.href = url.href;
  } catch {}
}
for (const price of findAll('[data-price]')) {
  const value = config.prices?.[price.dataset.price];
  if (typeof value === 'string' && value.trim()) price.textContent = value;
}

const dialog = $('#quote-dialog');
const form = $('#quote-form');
const plan = $('#selected-plan');
const center = $('#center-name');
const students = $('#student-count');
const branches = $('#branch-count');
const result = $('#quote-result');
const copyStatus = $('#copy-status');
const requestText = $('#request-text');
const contactLink = $('#contact-link');
try {
  const url = new URL(config.contactUrl);
  if (url.protocol === 'https:') contactLink.href = url.href;
} catch {}

for (const button of findAll('.quote')) {
  button.addEventListener('click', () => {
    form.reset();
    center.setCustomValidity('');
    plan.value = button.dataset.plan;
    result.hidden = true;
    copyStatus.textContent = '';
    dialog.showModal();
    center.focus();
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!center.value.trim()) {
    center.setCustomValidity('Markaz nomini kiriting.');
    center.reportValidity();
    return;
  }
  requestText.value = [
    'Assalomu alaykum! Ridzhan CRM bo‘yicha taklif olmoqchiman.',
    'Yo‘nalish: ' + plan.value,
    'Markaz: ' + center.value.trim(),
    'O‘quvchilar soni: ' + students.value,
    'Markazlar soni: ' + branches.value,
    'Iltimos, narx va ulash shartlarini yuboring.',
  ].join('\n');
  result.hidden = false;
  copyStatus.textContent = 'So‘rov tayyor. Matnni nusxalab, Telegram orqali yuboring.';
  requestText.focus();
});

center.addEventListener('input', () => center.setCustomValidity(''));
$('#copy-request').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(requestText.value);
    copyStatus.textContent = 'So‘rov nusxalandi.';
  } catch {
    requestText.focus();
    requestText.select();
    copyStatus.textContent = 'So‘rov matni belgilandi. Ctrl+C yoki ⌘C tugmalarini bosing.';
  }
});

$('#year').textContent = new Date().getFullYear();

// Section navigation and the product preview.
const display = $('.display');
let scheduled = false;
function drawHeader() {
  header.classList.toggle('scrolled', window.scrollY > 5);
  const tilt = Math.max(0, 10 - window.scrollY / 43);
  if (window.scrollY < 500 || display.style.getPropertyValue('--tilt') !== '0deg') {
    display.style.setProperty('--tilt', tilt + 'deg');
  }
  scheduled = false;
}
drawHeader();
window.addEventListener('scroll', () => {
  if (!scheduled) requestAnimationFrame(drawHeader);
  scheduled = true;
}, {passive:true});
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && navigation.classList.contains('open')) setMenu(false);
});
const rail = $('.rail');
const [back, forward] = findAll('.controls button');
function updateRail() {
  back.disabled = rail.scrollLeft <= 1;
  forward.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
function slide(direction) {
  const [first, second] = rail.children;
  rail.scrollBy({left:direction*(second.offsetLeft-first.offsetLeft),behavior:motion.matches?'smooth':'instant'});
}
back.addEventListener('click', () => slide(-1));
forward.addEventListener('click', () => slide(1));
rail.addEventListener('scroll', updateRail, {passive:true});
window.addEventListener('resize', updateRail);
updateRail();

// Keep all twelve walkthroughs linkable, including old bookmarks.
const modules = findAll('.module');
const chooser = $('.chooser');
const choices = findAll('a', chooser);
function showModule(hash) {
  const selected = modules.find(item => '#'+item.id === hash);
  if (!selected) return false;
  modules.forEach(item => item.hidden = item !== selected);
  for (const link of choices) {
    if (link.hash === hash) {
      link.setAttribute('aria-current','true');
      if (chooser.scrollWidth > chooser.clientWidth) {
        chooser.scrollLeft += link.getBoundingClientRect().left - chooser.getBoundingClientRect().left - 10;
      }
    } else link.removeAttribute('aria-current');
  }
  return true;
}
showModule(location.hash) || showModule('#lids');
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
  showModule(link.hash);
});
window.addEventListener('hashchange', () => {
  if (showModule(location.hash)) document.getElementById(location.hash.slice(1)).scrollIntoView();
});
