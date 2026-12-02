import { gsap } from 'gsap';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const S = 40; // half-width of a cube's top face
const D = 36; // cube height

// Icons are drawn in a box from -16 to 16 and laid flat on the cube's top face
const stations = [
  {
    name: 'Browser', sub: 'the form',
    icon: `<rect x="-14" y="-12" width="28" height="24" rx="3"/><path d="M-14 -5H14"/>`
  },
  {
    name: 'Route', sub: 'routes/web.php',
    icon: `<path d="M-12 0H-2M-2 0L10 -9M-2 0L10 9"/>`
  },
  {
    name: 'Controller', sub: 'PostController',
    icon: `<circle r="11"/><circle r="3"/>`
  },
  {
    name: 'Model', sub: 'Post',
    icon: `<rect x="-12" y="-13" width="24" height="8" rx="2"/><rect x="-12" y="-3" width="24" height="8" rx="2"/><rect x="-12" y="7" width="24" height="8" rx="2"/>`
  },
  {
    name: 'Database', sub: 'posts table',
    icon: `<ellipse cx="0" cy="-8" rx="12" ry="5"/><path d="M-12 -8V8A12 5 0 0 0 12 8V-8M-12 0A12 5 0 0 0 12 0"/>`
  },
  {
    name: 'View', sub: 'posts list',
    icon: `<rect x="-10" y="-13" width="20" height="26" rx="2"/><path d="M-5 -5H5M-5 0H5M-5 5H2"/>`
  }
].map((s, i) => ({ ...s, x: 110 + i * 136, y: 110 + i * 46 }));

let pkg, row, tl, stream, streamTween, lifts, rings;
const pos = (i) => ({ x: stations[i].x, y: stations[i].y - 40 });

// One isometric cube, centered on (0,0)
function cube(s, d) {
  const top   = `0,${-s / 2} ${s},0 0,${s / 2} ${-s},0`;
  const left  = `${-s},0 0,${s / 2} 0,${s / 2 + d} ${-s},${d}`;
  const right = `0,${s / 2} ${s},0 ${s},${d} 0,${s / 2 + d}`;
  return `<polygon class="left" points="${left}"/>
          <polygon class="right" points="${right}"/>
          <polygon class="top" points="${top}"/>`;
}

// A soft diamond on the floor under a cube
function shadow(s, d) {
  const w = s + 8;
  return `<polygon class="shadow" points="0,${d - w / 2} ${w},${d} 0,${d + w / 2} ${-w},${d}"/>`;
}

export function buildScene(el) {
  const track = stations.map((s) => `${s.x},${s.y}`).join(' ');
  el.innerHTML = `
    <svg viewBox="0 0 900 470" role="img" aria-label="A request travelling through Laravel">
      <defs>
        <pattern id="iso" width="60" height="30" patternUnits="userSpaceOnUse">
          <path d="M0 0L60 30M0 30L60 0"/>
        </pattern>
      </defs>
      <rect width="900" height="470" fill="url(#iso)"/>
      <polyline class="track" points="${track}"/>
      ${stations.map((s) => `
        <g class="station" transform="translate(${s.x},${s.y})">
          ${shadow(S, D)}
          <ellipse class="ring" cx="0" cy="${D}" rx="${S + 8}" ry="${(S + 8) / 2}"/>
          <g class="lift">
            ${cube(S, D)}
            <g class="icon" transform="matrix(0.8,0.4,-0.8,0.4,0,0)">${s.icon}</g>
          </g>
          <text class="name" y="${S / 2 + D + 20}" text-anchor="middle">${s.name}</text>
          <text class="subtext" y="${S / 2 + D + 37}" text-anchor="middle">${s.sub}</text>
        </g>`).join('')}
      <g id="row" opacity="0" transform="translate(${stations[4].x},${stations[4].y - 78})">
        <rect x="-46" y="-12" width="92" height="22" rx="4"/>
        <text text-anchor="middle" y="3">new row</text>
      </g>
      <g id="stream"></g>
      <g id="pkg">
        <g class="tag" opacity="0">
          <rect y="-37" height="18" rx="4"/>
          <text y="-24" text-anchor="middle"></text>
        </g>
        ${cube(14, 12)}
      </g>
    </svg>`;
  pkg = el.querySelector('#pkg');
  row = el.querySelector('#row');
  stream = el.querySelector('#stream');
  lifts = [...el.querySelectorAll('.lift')];
  rings = [...el.querySelectorAll('.ring')];
  gsap.set(pkg, pos(0));
}

export function setActive(i) {
  document.querySelectorAll('.station').forEach((n, k) => {
    n.classList.toggle('active', k === i);
  });
}

// The label above the package. Empty text hides it.
function setTag(text) {
  const g = pkg.querySelector('.tag');
  const w = text.length * 7.2 + 14;
  g.querySelector('text').textContent = text;
  g.querySelector('rect').setAttribute('x', -w / 2);
  g.querySelector('rect').setAttribute('width', w);
  g.setAttribute('opacity', text ? 1 : 0);
}

// Hop the cube and ripple a ring when the package arrives
function arrive(i) {
  if (reduce) return;
  gsap.fromTo(lifts[i], { y: 0 }, { y: -10, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' });
  gsap.fromTo(
    rings[i],
    { opacity: 0.8, scale: 0.6, transformOrigin: '50% 50%' },
    { opacity: 0, scale: 1.5, duration: 0.7, ease: 'power1.out' }
  );
}

function runStream({ from, to, count }) {
  stream.innerHTML = Array.from({ length: count }, () => `<g class="flow">${cube(10, 9)}</g>`).join('');
  const els = stream.querySelectorAll('.flow');
  const a = pos(from);
  const b = pos(to);

  if (reduce) {
    // No motion: spread the cubes evenly along the path
    els.forEach((el, k) => {
      const t = (k + 1) / (count + 1);
      gsap.set(el, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    });
    return;
  }

  const duration = 1.5;
  streamTween = gsap.fromTo(
    els,
    { ...a, opacity: 0 },
    { ...b, opacity: 1, duration, ease: 'none', repeat: -1, delay: 0.9, stagger: duration / count }
  );
}

// tags = { request: 'POST /posts', response: '302' }
export function goTo(step, tags = {}) {
  tl?.kill();
  streamTween?.kill();
  stream.innerHTML = '';
  if (step.stream) runStream(step.stream);

  gsap.killTweensOf(lifts);
  gsap.set(lifts, { y: 0 });
  pkg.classList.remove('failed', 'response');
  setTag(tags.request || '');

  const d = reduce ? 0 : 0.9;
  tl = gsap.timeline();

  // 1. Travel to the step's station and react
  tl.to(pkg, { ...pos(step.at), duration: d, ease: 'power2.inOut' });
  tl.add(() => arrive(step.at));

  // 2a. Rejected: turn red and bounce back to the browser
  if (step.fail) {
    tl.add(() => {
      pkg.classList.add('failed');
      setTag(tags.response || 'errors');
    })
      .to(pkg, { ...pos(0), duration: d, ease: 'power2.in' }, '+=0.3')
      .add(() => { setActive(0); arrive(0); })
      .to(pkg, { x: '+=8', repeat: 5, yoyo: true, duration: reduce ? 0 : 0.05 });
  }

  // 2b. Response: turn blue and travel all the way back
  if (step.respond) {
    tl.add(() => {
      pkg.classList.add('response');
      setTag(tags.response || '');
    })
      .to(pkg, { ...pos(0), duration: reduce ? 0 : d * 1.8, ease: 'power1.inOut' }, '+=0.4')
      .add(() => { setActive(0); arrive(0); });
  }

  tl.to(row, { opacity: step.row ? 1 : 0, duration: reduce ? 0 : 0.4 }, 0.4);
}