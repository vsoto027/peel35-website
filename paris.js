'use strict';

const one = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const media = 'assets/paris/';
const desktop = matchMedia('(min-width: 850px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const choose = (buttons, selected) => buttons.forEach((button, index) =>
  button.setAttribute('aria-pressed', index === selected));

const header = one('.masthead');
const menu = one('.menu');
function showMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
function tintHeader() {
  header.classList.toggle('scrolled', scrollY > 22);
}
tintHeader();
window.addEventListener('scroll', tintHeader, {passive:true});
menu.addEventListener('click', event => {
  const open = !header.classList.contains('expanded');
  showMenu(open);
  if (open && event.detail === 0) one('nav a', header).focus();
});
desktop.addEventListener('change', () => showMenu(false));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    showMenu(false);
    menu.focus();
  }
});

// Only the first gallery plate is part of the initial download.
const gallery = one('.hero');
const plate = one('.plate');
const thumbnails = all('.thumbs button');
const frames = [
  ['paris', 'A Paris portrait in a wide red hat, in the light of a streetlamp'],
  ['riviera-coast', 'The colorful houses and turquoise water of the Italian coast'],
  ['freeze', 'A black and white fashion portrait with overlapping flash exposures'],
  ['rose', 'Red rose emerging from a dark background'],
  ['brklyn-bridge', 'Portrait in golden light by the Golden Gate Bridge']
];
let frame = 0;
let requestedFrame = 0;
const pad = n => String(n).padStart(2, '0');
async function selectFrame(index) {
  const target = (index + frames.length) % frames.length;
  requestedFrame = target;
  if (frame === target) return;
  const [file,alt] = frames[target];
  const next = document.createElement('picture');
  const photo = new Image();
  photo.alt = alt;
  photo.src = media + (target === 0 && innerWidth < 540 ? 'paris-sm' : file) + '.webp';
  next.append(photo);
  try { await photo.decode(); } catch { if (!photo.naturalWidth) { requestedFrame = frame; return; } }
  if (requestedFrame !== target || target === frame) return;
  const current = one('.current', plate);
  // Hold the outgoing crop still while the next frame fades in.
  const outgoing = one('img', current);
  outgoing.style.objectPosition = getComputedStyle(outgoing).objectPosition;
  outgoing.style.transform = getComputedStyle(outgoing).transform;
  frame = target;
  gallery.dataset.frame = target;
  plate.append(next);
  next.getBoundingClientRect();
  next.classList.add('current');
  current.classList.remove('current');
  current.setAttribute('aria-hidden', 'true');
  setTimeout(() => current.remove(), reduced.matches ? 0 : 500);
  choose(thumbnails, frame);
  one('.frame-number').textContent = pad(frame + 1);
  one('.frame-name').textContent = thumbnails[frame].getAttribute('aria-label');
  one('.edge b').textContent = '▷ ' + pad(frame + 1) + 'A';
}
thumbnails.forEach((button, index) => button.addEventListener('click', () => selectFrame(index)));
one('.next').addEventListener('click', () => selectFrame(requestedFrame + 1));
one('.prev').addEventListener('click', () => selectFrame(requestedFrame - 1));
one('.gallery').addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  const direction = event.key === 'ArrowLeft' ? -1 : 1;
  selectFrame(requestedFrame + direction);
  if (thumbnails.includes(event.target)) thumbnails[requestedFrame].focus();
});
let start;
gallery.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
gallery.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) selectFrame(requestedFrame + (dx < 0 ? 1 : -1));
  start = null;
}, {passive:true});

// All film samples use the same source composition.
const films = [
  ['agave400','Agave-400','Expired / ISO 400','Sun-warmed highlights with a sea-green tint in the shadows.'],
  ['riviera400','Riviera 400','Editorial / ISO 400','Creamy whites, golden skin and the turquoise of a summer coast.'],
  ['noir-3200','Noir 3200','Black & white / ISO 3200','Strong contrast and a coarse silver texture in the midtones.'],
  ['brklyn400','BRKLYN-400','Editorial / ISO 400','Cool shadows and muted color keep the warmth in skin.'],
  ['sotoa1','Soto-1','Signature / ISO 200','Deep greens and crisp edges with a little warmth in the whites.'],
  ['jxp2','JXP-2','Signature / ISO 400','Bright midtones and rich color with visible grain.'],
  ['infra-red','Infra Red','Infrared / ISO 200','False color shifts the landscape toward crimson and cobalt.'],
  ['cyan-shift','Cyan Shift','Experimental / ISO 400','Cyan takes over the shadows while skin stays warm.'],
  ['lumen-thermal','Lumen Thermal','Lumen / 1-bit RGB','Layers of red, green and blue dots build up a thermal print.'],
  ['lumen-drift','Lumen Drift','Lumen / 1-bit RGB','Deep cyan shadows break into tiny points of light.'],
  ['lumen-1600','Lumen 1600','Lumen / ISO 1600','Silver grain with a soft glow around the brightest details.'],
  ['lumen-neon','Lumen Neon','Lumen / 1-bit RGB','Amber and electric cyan separate into a fine pattern of dots.']
];
const slider = one('.compare input');
function split() {
  const fraction = Number(slider.value);
  one('.compare').style.setProperty('--split', fraction + '%');
  slider.setAttribute('aria-valuetext', fraction + '% original');
  one('.before-tag').hidden = fraction < 25;
  one('.after-tag').hidden = fraction > 68;
}
slider.addEventListener('input', split);
const swatches = one('.swatches');
function selectFilm(index) {
  const [id, name, type, copy] = films[index];
  const after = one('.after');
  after.src = media + 'lab/' + id + '.webp';
  after.alt = 'The same portrait on ' + name;
  one('.after-tag').textContent = name;
  one('.type').textContent = type;
  one('.stock-caption h3').textContent = name;
  one('.description').textContent = copy;
  if (Number(slider.value) > 80) { slider.value = 37; split(); }
  choose([...swatches.children], index);
  if (swatches.scrollWidth > swatches.clientWidth) {
    const button = swatches.children[index];
    swatches.scrollTo({left:button.offsetLeft + (button.clientWidth - swatches.clientWidth)/2,
      behavior:reduced.matches ? 'instant' : 'smooth'});
  }
}
films.forEach(([id, name], index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', name);
  button.title = name;
  button.setAttribute('aria-pressed', index === 0);
  const thumb = new Image();
  thumb.loading = 'lazy';
  thumb.alt = '';
  thumb.src = media + 'thumbs/' + id + '.webp';
  const label = document.createElement('span');
  label.textContent = name;
  button.append(thumb, label);
  button.addEventListener('click', () => selectFilm(index));
  swatches.append(button);
});

// States are renders from the shipping intro, not CSS color approximations.
const tools = {
  develop: {
    title:'From negative to print.',
    copy:'See the orange negative turn into a finished photograph as the scan passes over it.',
    alt:'Kino 400T portrait', options:['Negative','Print'], files:['paris-sm','paris-sm'], initial:0
  },
  motion: {
    title:'Draw the motion.',
    copy:'In Flash Path, select your subject and draw a trail. Choose Smooth for a blur or Freeze for distinct flashes.',
    alt:'Graphite 400 studio portrait', options:['Original','Smooth','Freeze'], files:['off','smooth','freeze'], initial:2
  },
  grain: {
    title:'Inside the grain.',
    copy:'Move from the shadow to a petal. See how the color and texture of Rein Portrait 160 change with the light.',
    alt:'Close-up of a red rose on Rein Portrait 160', options:['Shadow','Petal'], files:['rose','rose'], initial:1
  },
  light: {
    title:'Follow the light.',
    copy:'Tap a light in a supported film to dial its flare up or down. Compare the streak across this headlight.',
    alt:'Headlight with anamorphic flare', options:['Off','Stock','Boost'], files:['lights-0','lights-100','lights-200'], initial:2
  }
};
const toolButtons = all('.tools button');
const sample = one('.sample');
const options = one('.options');
const result = one('.result');
const negative = one('.negative');
function loadNegative() {
  if (!negative.hasAttribute('src')) negative.src = negative.dataset.src;
}
if ('IntersectionObserver' in window) {
  const nearBench = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    nearBench.disconnect();
    loadNegative();
  }, {rootMargin:'480px'});
  nearBench.observe(sample);
} else loadNegative();
let scanTimer;
function showOption(index) {
  clearTimeout(scanTimer);
  const key = sample.dataset.tool;
  const active = tools[key];
  const src = media + active.files[index] + '.webp';
  if (result.getAttribute('src') !== src) result.src = src;
  result.alt = active.alt + ' · ' + active.options[index];
  sample.dataset.state = index;
  choose([...options.children], index);
}
function showTool(key) {
  const tool = tools[key];
  if (key === sample.dataset.tool) return;
  const activeButton = one('[data-tool="' + key + '"]', one('.tools'));
  choose(toolButtons, toolButtons.indexOf(activeButton));
  sample.dataset.tool = key;
  one('.tool-copy h3').textContent = tool.title;
  one('.tool-copy p').textContent = tool.copy;
  options.setAttribute('aria-label', activeButton.textContent + ' preview');
  options.replaceChildren(...tool.options.map(label => {
    const button = document.createElement('button');
    button.textContent = label;
    return button;
  }));
  if (key === 'develop') loadNegative();
  if (key === 'grain') one('.loupe').style.backgroundImage = 'url("assets/paris/rose-detail.webp")';
  showOption(tool.initial);
}
toolButtons.forEach(button => button.addEventListener('click', () => showTool(button.dataset.tool)));
options.addEventListener('click', event => {
  const index = [...options.children].indexOf(event.target);
  if (index >= 0) showOption(index);
});
if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.intersectionRatio >= .55)) return;
    observer.disconnect();
    if (sample.dataset.tool === 'develop' && !sample.dataset.state) {
      loadNegative();
      negative.decode().then(() => {
        if (sample.dataset.tool === 'develop' && !sample.dataset.state)
          scanTimer = setTimeout(() => showOption(1), 850);
      }).catch(() => {
        if (sample.dataset.tool === 'develop') showOption(1);
      });
    }
  }, {threshold:.55});
  observer.observe(sample);
}
function openExample() {
  if (location.hash === '#lumen') {
    selectFilm(8);
    one('#lab').scrollIntoView();
  }
  if (location.hash === '#grain') {
    showTool('grain');
    one('#darkroom').scrollIntoView();
  }
}
one('a[href="#grain"]').addEventListener('click', event => {
  if (location.hash === '#grain') { event.preventDefault(); openExample(); }
});
window.addEventListener('hashchange', openExample);
openExample();

// Mobile links go straight to Apple. Desktop visitors can scan or follow the link.
const download = one('#download');
const player = one('#player');
const video = one('video');
const videoError = one('.video-error');
function showQR() {
  if (player.open) player.close();
  download.showModal();
}
one('.qr-trigger').addEventListener('click', showQR);
function plainClick(event) {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button);
}
all('a.get').forEach(link => link.addEventListener('click', event => {
  if (plainClick(event) && matchMedia('(pointer:fine) and (hover:hover)').matches &&
      !navigator.maxTouchPoints && download.showModal) {
    event.preventDefault();
    showQR();
  }
}));
all('[data-film]').forEach(link => link.addEventListener('click', event => {
  if (!player.showModal || !plainClick(event)) return;
  event.preventDefault();
  one('#video-title').textContent = link.dataset.film;
  videoError.hidden = true;
  one('a', videoError).href = link.href;
  video.src = link.href;
  player.showModal();
  video.play().catch(() => { if (video.error) videoError.hidden = false; });
}));
video.addEventListener('error', () => { if (player.open) videoError.hidden = false; });
player.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
});
all('dialog').forEach(dialog => {
  one('.dismiss', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
