'use strict';

const $ = (selector, context = document) => context.querySelector(selector);
const findAll = (selector, context = document) => [...context.querySelectorAll(selector)];

const navigation = $('#navigation');
const menu = $('.menu');
const header = $('.site-header');
const heroShell = $('.hero-shell');
let headerFrame = 0;

function updateHeaderContrast() {
  headerFrame = 0;
  const onHero = heroShell.getBoundingClientRect().bottom > header.clientHeight / 2;
  header.toggleAttribute('data-on-hero', onHero);
}

function scheduleHeaderContrast() {
  if (!headerFrame) headerFrame = requestAnimationFrame(updateHeaderContrast);
}

updateHeaderContrast();
window.addEventListener('scroll', scheduleHeaderContrast, { passive: true });
window.addEventListener('resize', scheduleHeaderContrast);
window.addEventListener('pageshow', scheduleHeaderContrast);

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
  themeColor.content = dark ? '#17131e' : '#f8f7fc';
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

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  findAll('[data-reveal]').forEach((element) => reveal.observe(element));
}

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

const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce)');

function glassDisplacement(width, height, radius, strength, lighting) {
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const corner = Math.min(radius, halfWidth, halfHeight);
  const bevel = Math.min(17, corner);
  const offsets = new Float32Array(width * height * 2);
  if (!bevel) return offsets;

  // The normals of the rounded edge bend the image toward the center of the glass.
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = x + .5 - halfWidth;
      const dy = y + .5 - halfHeight;
      const edgeX = Math.max(Math.abs(dx) - halfWidth + corner, 0);
      const edgeY = Math.max(Math.abs(dy) - halfHeight + corner, 0);
      const length = Math.hypot(edgeX, edgeY);
      const fromRim = corner - length;
      if (!length || fromRim < 0 || fromRim >= bevel) continue;

      const index = (y * width + x) * 2;
      const normalX = Math.sign(dx) * edgeX / length;
      const normalY = Math.sign(dy) * edgeY / length;
      const curve = 1 - fromRim / bevel;
      const amount = -strength * curve ** 1.35;
      offsets[index] = normalX * amount;
      offsets[index + 1] = normalY * amount;
      if (lighting) {
        const key = Math.max(0, -.58 * normalX - .81 * normalY) ** 4;
        const bounce = Math.max(0, .71 * normalX + .71 * normalY) ** 6;
        const band = Math.exp(-((fromRim - 4) ** 2) / 18);
        lighting[index] = curve * curve * (.07 + .09 * bounce);
        lighting[index + 1] = band * (key * (.29 - .17 * x / width) + bounce * .14 * x / width);
      }
    }
  }
  return offsets;
}

function startGlassOptics() {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const strength = 12;
  const scratch = document.createElement('canvas');
  const buffer = scratch.getContext('2d', { willReadFrequently: true });
  if (!buffer || !('ResizeObserver' in window)) return;

  function svgPart(tag, attributes) {
    const element = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  function watchBackdrop(surface, index) {
    const id = 'glass-optics-' + index;
    const filter = svgPart('filter', { id, x: '0%', y: '0%', width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' });
    const map = svgPart('feImage', { x: 0, y: 0, preserveAspectRatio: 'none', result: 'bevel' });
    filter.append(map, svgPart('feDisplacementMap', { in: 'SourceGraphic', in2: 'bevel', scale: 32, xChannelSelector: 'R', yChannelSelector: 'G' }));
    $('.icon-defs').append(filter);

    const observer = new ResizeObserver(() => {
      const width = surface.offsetWidth;
      const height = surface.offsetHeight;
      if (!width || !height) return;
      const radius = parseFloat(getComputedStyle(surface).borderTopLeftRadius);
      const offsets = glassDisplacement(width, height, radius, strength);
      scratch.width = width;
      scratch.height = height;
      const data = buffer.createImageData(width, height);
      for (let pixel = 0; pixel < width * height; pixel += 1) {
        data.data[pixel * 4] = 128 + offsets[pixel * 2] * 255 / 32;
        data.data[pixel * 4 + 1] = 128 + offsets[pixel * 2 + 1] * 255 / 32;
        data.data[pixel * 4 + 3] = 255;
      }
      buffer.putImageData(data, 0, 0);
      map.setAttribute('width', width);
      map.setAttribute('height', height);
      map.setAttribute('href', scratch.toDataURL());
      surface.style.setProperty('--glass-optics', 'url("#' + id + '")');
    });
    observer.observe(surface);
  }

  function watchPhoto(surface) {
    const photo = $('img', surface.parentElement);
    const lens = document.createElement('canvas');
    lens.className = 'glass-photo-lens';
    lens.setAttribute('aria-hidden', 'true');
    const context = lens.getContext('2d');
    if (!photo || !context) return;
    surface.prepend(lens);

    let offsets;
    let lighting;
    let lastRadius;
    let frame = 0;
    function draw() {
      if (!photo.complete || !photo.naturalWidth || reducedTransparency.matches) return;
      const bounds = lens.getBoundingClientRect();
      const width = Math.round(bounds.width);
      const height = Math.round(bounds.height);
      if (!width || !height) return;

      const radius = parseFloat(getComputedStyle(surface).borderTopLeftRadius);
      if (!offsets || lens.width !== width || lens.height !== height || lastRadius !== radius) {
        lens.width = width;
        lens.height = height;
        lastRadius = radius;
        lighting = new Float32Array(width * height * 2);
        offsets = glassDisplacement(width, height, radius, strength, lighting);
      }

      // Repaint the same object-fit crop before sampling it through the curved edge.
      const rect = photo.getBoundingClientRect();
      const style = getComputedStyle(photo);
      const [positionX, positionY] = style.objectPosition.split(' ').map(value => parseFloat(value) / 100);
      const scale = Math.max(rect.width / photo.naturalWidth, rect.height / photo.naturalHeight);
      const photoWidth = photo.naturalWidth * scale;
      const photoHeight = photo.naturalHeight * scale;
      const inset = strength + 2;
      const sourceWidth = width + inset * 2;
      const sourceHeight = height + inset * 2;
      scratch.width = sourceWidth;
      scratch.height = sourceHeight;
      const left = rect.left - bounds.left + inset;
      const top = rect.top - bounds.top + inset;
      buffer.beginPath();
      if (buffer.roundRect) buffer.roundRect(left, top, rect.width, rect.height, parseFloat(style.borderTopLeftRadius));
      else buffer.rect(left, top, rect.width, rect.height);
      buffer.clip();
      buffer.drawImage(photo,
        left + (rect.width - photoWidth) * positionX,
        top + (rect.height - photoHeight) * positionY, photoWidth, photoHeight);
      const source = buffer.getImageData(0, 0, sourceWidth, sourceHeight).data;
      const result = context.createImageData(width, height);

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const pixel = y * width + x;
          const dx = offsets[pixel * 2];
          const dy = offsets[pixel * 2 + 1];
          const base = (Math.round(y + dy + inset) * sourceWidth + Math.round(x + dx + inset)) * 4;
          const outer = (Math.round(y + dy * 1.08 + inset) * sourceWidth + Math.round(x + dx * 1.08 + inset)) * 4;
          const inner = (Math.round(y + dy * .92 + inset) * sourceWidth + Math.round(x + dx * .92 + inset)) * 4;
          const red = source[outer + 3] ? source[outer] : source[base];
          const blue = source[inner + 3] ? source[inner + 2] : source[base + 2];
          const reflection = lighting[pixel * 2 + 1];
          const transmission = .49 - lighting[pixel * 2];
          const tint = 1 - reflection - transmission;
          result.data[pixel * 4] = red * transmission + 29 * tint + 255 * reflection;
          result.data[pixel * 4 + 1] = source[base + 1] * transmission + 15 * tint + 243 * reflection;
          result.data[pixel * 4 + 2] = blue * transmission + 45 * tint + 255 * reflection;
          result.data[pixel * 4 + 3] = source[base + 3];
        }
      }
      context.putImageData(result, 0, 0);
      surface.classList.add('has-photo-lens');
    }

    function finishTransition() {
      cancelAnimationFrame(frame);
      draw();
    }

    photo.addEventListener('load', draw);
    photo.addEventListener('transitionrun', (event) => {
      if (event.propertyName !== 'transform' || reducedTransparency.matches) return;
      cancelAnimationFrame(frame);
      function trackCrop() {
        draw();
        frame = requestAnimationFrame(trackCrop);
      }
      frame = requestAnimationFrame(trackCrop);
    });
    photo.addEventListener('transitionend', finishTransition);
    photo.addEventListener('transitioncancel', finishTransition);
    reducedTransparency.addEventListener('change', draw);
    const observer = new ResizeObserver(draw);
    observer.observe(photo);
    observer.observe(surface);
  }

  if (CSS.supports('backdrop-filter', 'url("#glass-optics-0")')) {
    findAll('.nav-row, .jump-inner, .hero-secondary').forEach(watchBackdrop);
  }
  findAll('.hero-float, .story-overlay').forEach(watchPhoto);
}

startGlassOptics();
