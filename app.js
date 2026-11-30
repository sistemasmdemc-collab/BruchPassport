'use strict';

const CONFIG = Object.freeze({
  SUPABASE_URL: 'https://jgdlsdtehworemxcdxut.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable__BVUUKiD1uuI_9jjIAVHDw_qVw6UB-p',
  CYCLE_SIZE: 10,
  TICKET_PRICE_COP: 150000
});

const LIVE = !/PEGA_AQUI/.test(CONFIG.SUPABASE_URL + CONFIG.SUPABASE_ANON_KEY);
const LANDED = location.hash;
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const INK = !matchMedia('(pointer:coarse)').matches && !IS_IOS;

const REWARDS = [
  [3, 'Almuerzo en Tanoshii', 'Válido de lunes a viernes.'],
  [5, 'Un brunch gratis', 'Un brunch de cortesía para ti.'],
  [10, '1 brunch gratis + masaje de 60 minutos', 'Un brunch de cortesía y un masaje de 60 minutos.']
];

const STAMPS = [
  {country:'ESPAÑA',theme:'TAPAS & BRUNCH',city:'MADRID',c:'#9b3b3b',shape:'rect',r:'-4deg',art:'<ellipse cx="100" cy="112" rx="40" ry="17"/><ellipse cx="100" cy="110" rx="31" ry="11" stroke-width="1.3"/><path d="M60 112H48M140 112h12"/><g fill="currentColor" stroke="none"><circle cx="88" cy="108" r="2.2"/><circle cx="102" cy="112" r="2.2"/><circle cx="114" cy="107" r="2.2"/><circle cx="95" cy="115" r="1.8"/></g>'},
  {country:'FRANCIA',alt:'FRANCE',theme:'PÂTISSERIE & BRUNCH',city:'PARIS',c:'#2f55a4',shape:'circle',r:'5deg',art:'<path d="M58 118C60 92 80 80 100 80s40 12 42 38c-10-12-20-14-30-8-4-12-20-12-24 0-10-6-20-4-30 8z"/><path d="M84 88l6 22M100 82v26M116 88l-6 22" stroke-width="1.5"/>'},
  {country:'COLOMBIA',theme:'SABORES & BRUNCH',city:'MEDELLÍN',c:'#a8741a',shape:'rect',r:'3deg',art:'<path d="M74 92h46v20a23 23 0 0 1-46 0z"/><path d="M120 98h7a8 8 0 0 1 0 16h-9"/><path d="M66 141h62"/><path d="M88 74q-5 7 0 13M100 72q-5 8 0 15M112 74q-5 7 0 13" stroke-width="1.5"/>'},
  {country:'ARGENTINA',theme:'PARRILLA & BRUNCH',city:'BUENOS AIRES',c:'#6a4aa0',shape:'hex',r:'-6deg',art:'<path d="M66 108c0-16 20-26 40-24 22 2 34 14 30 28-4 14-24 22-44 20-18-2-26-10-26-24z"/><circle cx="118" cy="106" r="7"/><path d="M80 98l12 12M92 94l16 18M82 114l10 8" stroke-width="1.5"/>'},
  {country:'ITALIA',theme:'DOLCE & BRUNCH',city:'ROMA',c:'#b4572c',shape:'circle',r:'-3deg',art:'<path d="M64 88q36-12 72 0L100 140z"/><path d="M68 95q32-10 64 0" stroke-width="1.5"/><circle cx="92" cy="107" r="5"/><circle cx="108" cy="111" r="5"/><circle cx="100" cy="125" r="4"/>'},
  {country:'JAPÓN',theme:'MATCHA & BRUNCH',city:'TOKIO',c:'#8a2f55',shape:'hex',r:'6deg',art:'<path d="M64 110h72a36 30 0 0 1-72 0z"/><path d="M80 142h40"/><circle cx="96" cy="90" r="9" fill="currentColor"/><path d="M118 104l22-26M127 106l22-26" stroke-width="1.8"/>'}
];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => new Intl.NumberFormat('es-CO').format(n);

const DEFAULT_MEMBER = {
  name: 'Tu Nombre',
  first: 'Tu',
  since: 'marzo de 2026',
  visits: 7,
  refs: 4,
  code: 'BRUNCH-TU-2026',
  last: 'domingo, 4 oct'
};

let M = { ...DEFAULT_MEMBER };
if (!LIVE) {
  try {
    const saved = localStorage.getItem('bp_member');
    if (saved) M = JSON.parse(saved);
  } catch (e) {}
}

const saveDemo = () => {
  try { localStorage.setItem('bp_member', JSON.stringify(M)); } catch (e) {}
};

function clearLocalSessionState() {
  opened = false;
  tab = 'passport';
  M = { ...DEFAULT_MEMBER };
  try {
    localStorage.removeItem('bp_member');
    sessionStorage.removeItem('bp_tema');
  } catch (e) {}
}

function cyc(v, canjes, list = REWARDS) {
  const C = CONFIG.CYCLE_SIZE;
  const c = v > 0 ? Math.floor((v - 1) / C) : 0;
  const r = v - c * C;
  const cj = canjes || [];
  const earned = [];
  for (let k = 0; k * C < v; k++) {
    list.forEach(x => {
      const a = k * C + x[0];
      if (a <= v) earned.push({ a, t: x[1] });
    });
  }
  const pending = earned.filter(e => !cj.includes(e.a));
  const nx = list.find(x => x[0] > r);
  const next = nx
    ? { t: nx[1], faltan: nx[0] - r, to: nx[0] }
    : { t: list[0][1], faltan: (C - r) + list[0][0], to: C + list[0][0] };
  const prev = [0, ...list.map(x => x[0])].filter(n => n <= r).pop();
  return { c, r, pending, avail: pending.length, next, ring: (r - prev) / (next.to - prev) };
}

/* Stamp illustrations */
function stampSVG(s, locked) {
  const c = locked ? '#b3ad98' : s.c;
  const a = `fill="none" stroke="${c}" stroke-width="5"`;
  const b = `fill="none" stroke="${c}" stroke-width="1.5"`;
  const shapes = {
    rect: `<rect x="14" y="20" width="172" height="160" rx="36" ${a}/><rect x="23" y="29" width="154" height="142" rx="29" ${b}/>`,
    circle: `<circle cx="100" cy="100" r="88" ${a}/><circle cx="100" cy="100" r="80" ${b}/>`,
    hex: `<polygon points="100,8 180,50 180,150 100,192 20,150 20,50" stroke-linejoin="round" ${a}/><polygon points="100,18 171,56 171,144 100,182 29,144 29,56" stroke-linejoin="round" ${b}/>`
  };
  const filterAttr = locked ? 'opacity=".6"' : (INK ? 'filter="url(#ink)"' : 'opacity=".92"');
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Sello de ${s.country}"><g ${filterAttr} color="${c}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" fill="none">${shapes[s.shape]}<text x="100" y="54" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="22" font-weight="600" letter-spacing="1" fill="${c}" stroke="none">${s.country}</text><text x="100" y="68" text-anchor="middle" font-family="Manrope,sans-serif" font-size="8" letter-spacing=".7" fill="${c}" stroke="none">${s.theme}</text><g transform="translate(0,6)" stroke-width="2.6">${s.art}</g><text x="100" y="162" text-anchor="middle" font-family="Manrope,sans-serif" font-size="12" font-weight="500" letter-spacing="1.2" fill="${c}" stroke="none">${s.city}</text></g></svg>`;
}

$('#sStamps').innerHTML = STAMPS.slice(0, 4).map(s => `<div class="st" style="--r:${s.r}">${stampSVG(s)}</div>`).join('');
$('#collection').innerHTML = STAMPS.map(s => `<figure class="rv bg-[#f3eedf] rounded-2xl p-2 shadow-sm"><div class="st" style="--r:${s.r}">${stampSVG(s)}</div></figure>`).join('');
$('#phoneStamps').innerHTML = STAMPS.map((s, i) => `<div class="st" style="--r:${s.r}">${stampSVG(s, i >= 4)}</div>`).join('');

/* Routing & View State */
let lastRouteBeforePrivacy = '#home';

async function route() {
  const raw = (location.hash || '#home').slice(1);
  if (raw.startsWith('access_token')) return;
  if (raw.startsWith('error')) {
    history.replaceState(null, '', '#login');
    setTimeout(() => say($('#lerr'), 'Ese enlace venció. Solicita uno nuevo.', false), 100);
  }
  const validViews = ['home', 'join', 'login', 'member', 'staff', 'admin', 'privacidad'];
  const id = validViews.includes(raw) ? raw : (raw.startsWith('error') ? 'login' : 'home');

  if (id === 'privacidad') {
    $('#privBack').setAttribute('href', lastRouteBeforePrivacy || '#home');
  } else {
    lastRouteBeforePrivacy = '#' + id;
  }

  if (LIVE && ['member', 'staff', 'admin'].includes(id)) {
    await refreshSession();
    if (!sess) {
      location.hash = '#login';
      return;
    }
    if ((id === 'staff' || id === 'admin') && !isStaff) {
      location.hash = '#member';
      return;
    }
  }

  $$('.view').forEach(v => v.classList.toggle('on', v.id === id));
  scrollTo(0, 0);
  if (id !== 'staff') stopScan();
  if (id === 'login') $('#demoNote').classList.toggle('hidden', LIVE);
  if (id === 'member') {
    await loadMe();
    renderMember();
  }
  if (id === 'admin') renderAdmin();
  $('#nav').classList.toggle('!bg-pine', id !== 'home');
  if (id === 'home' && window._resizeBubbles) {
    requestAnimationFrame(window._resizeBubbles);
  }
  setTimeout(observe, 50);
}
addEventListener('hashchange', route);

/* Reveal on scroll */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

function observe() {
  $$('.rv:not(.in)').forEach(el => io.observe(el));
}

/* Home rewards */
const homeCard = (n, t, u) => `<div class="rv card shine glass p-6 min-h-[170px] flex flex-col justify-between"><p class="font-serif text-6xl gold-text">${n}</p><div><p class="text-xs text-cream/60">${u}</p><p class="font-serif text-xl leading-tight mt-1">${t}</p></div></div>`;
$('#homeRewards').innerHTML = REWARDS.map(([n, t]) => homeCard(n, t, 'sellos')).join('');

/* Join Form */
$('#joinForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('#err');
  const g = i => $('#' + i).value.trim();

  if (['fn', 'ln', 'em', 'ph', 'bd', 'co', 'ci', 'src'].some(i => !g(i)) || !/^\S+@\S+\.\S+$/.test(g('em'))) {
    say(err, 'Completa todos los campos obligatorios y usa un correo válido.', false);
    return;
  }

  if (!LIVE) {
    M = {
      name: g('fn') + ' ' + g('ln'),
      first: g('fn'),
      since: new Date().toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }),
      visits: 1,
      refs: 0,
      last: 'Hoy',
      code: 'BRUNCH-' + g('fn').toUpperCase().replace(/[^A-ZÁÉÍÓÚÑ]/g, '') + '-2026'
    };
    saveDemo();
    location.hash = '#member';
    return;
  }

  if ($('#pw').value.length < 8) {
    say(err, 'Tu contraseña debe tener al menos 8 caracteres.', false);
    return;
  }
  if ($('#pw').value !== $('#pw2').value) {
    say(err, 'Las contraseñas no coinciden.', false);
    return;
  }
  if (!$('#ok').checked) {
    say(err, 'Acepta la autorización de datos para continuar.', false);
    return;
  }

  const btn = $('#joinBtn');
  btn.disabled = true;
  const { data, error } = await sb.auth.signUp({
    email: g('em'),
    password: $('#pw').value,
    options: {
      emailRedirectTo: location.origin,
      data: {
        nombre: g('fn'),
        apellido: g('ln'),
        telefono: g('ph'),
        cumpleanos: g('bd'),
        pais: g('co'),
        ciudad: g('ci'),
        fuente: g('src'),
        ref_code: g('ref').toUpperCase(),
        acepta: true,
        politica: '2026-11-v1'
      }
    }
  });
  btn.disabled = false;

  if (error) {
    say(err, errEs(error.message), false);
    return;
  }
  if (data.session) {
    location.hash = '#member';
  } else {
    say(err, 'Casi listo. Te enviamos un enlace de confirmación a tu correo. Ábrelo para activar tu pasaporte y luego ingresa.', true);
  }
});

/* Member Dashboard */
let tab = 'passport';
let opened = false;

function setTab(t) {
  tab = t;
  $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $$('[data-p]').forEach(p => p.classList.toggle('hidden', p.dataset.p !== t));
  if (t === 'dash') animDash();
}
$('#tabs').addEventListener('click', e => {
  if (e.target.dataset.t) setTab(e.target.dataset.t);
});

function renderStamps() {
  const list = M.list || Array.from({ length: M.visits }, (_, i) => ({ tema: STAMPS[i % 6].country }));
  const cnt = {};
  list.forEach(v => {
    const s = STAMPS.find(x => x.country === v.tema || x.alt === v.tema);
    if (s) cnt[s.country] = (cnt[s.country] || 0) + 1;
  });
  $('#stamps').innerHTML = STAMPS.map((s, i) => {
    const n = cnt[s.country] || 0;
    return `<div class="relative"><div class="st ${n ? 'earned' : ''}" style="--r:${s.r};--d:${i * 0.22}s">${stampSVG(s, !n)}</div>${n > 1 ? `<span class="absolute -top-1 -right-1 z-10 bg-gold text-pine text-[11px] font-bold rounded-full px-2 py-0.5 shadow">x${n}</span>` : ''}</div>`;
  }).join('');
}

function renderMember() {
  const K = cyc(M.visits, M.canjes, REWARDS);
  const rp = [];
  for (let k = 1; k <= M.refs; k++) {
    if (!(M.canjesRef || []).includes(k)) rp.push(k);
  }
  const welcome = !!M.refPor && !(M.canjesBien || []).includes(1);

  $('#mName').textContent = M.name;
  $('#pName').textContent = M.name;
  $('#pSince').textContent = M.since;
  $('#pVisits').textContent = `${M.visits} sellos · ciclo ${K.c + 1}`;
  $('#pBar').style.width = '0';
  setTimeout(() => { $('#pBar').style.width = `${(K.r / CONFIG.CYCLE_SIZE) * 100}%`; }, 200);

  $('#book').classList.toggle('open', opened);
  if (opened) renderStamps();
  else $('#stamps').innerHTML = '';

  $('#code').textContent = M.code;
  $('#refCount').textContent = M.refs;

  $('#rewardList').innerHTML = REWARDS.map(([n, t, d]) => {
    const ok = K.r >= n;
    const pct = Math.min(100, (K.r / n) * 100);
    const redeemed = (M.canjes || []).includes(K.c * CONFIG.CYCLE_SIZE + n);
    return `<div class="card shine p-7 ${ok ? 'bg-pine text-cream' : 'glass-light'}">
      <div class="flex justify-between items-start">
        <p class="font-serif text-5xl ${ok ? 'gold-text' : ''}">${n}<span class="font-serif text-lg ml-1">sellos</span></p>
        <span class="text-xs px-3 py-1 rounded-full ${ok ? 'bg-gold text-pine' : 'bg-pine/10'}">${redeemed ? 'Canjeado' : ok ? 'Desbloqueado' : 'Faltan ' + (n - K.r)}</span>
      </div>
      <p class="font-serif text-2xl mt-6">${t}</p>
      <p class="text-sm mt-1 ${ok ? 'text-cream/70' : 'text-pine/65'}">${d}</p>
      <div class="h-1.5 rounded-full mt-5 ${ok ? 'bg-cream/20' : 'bg-pine/10'}"><div class="h-full rounded-full bg-gold" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');

  const used = (M.canjesRef || []).length;
  $('#refCoupons').innerHTML = `<div class="rounded-2xl bg-pine text-cream p-5"><p class="text-sm text-cream/70">Cupones de 20% por canjear</p><p class="font-serif text-5xl gold-text mt-1">${rp.length}</p><p class="text-sm text-cream/70 mt-2">Se usa un cupón por visita y se canjea con tu anfitrión.</p></div>` +
    (M.refPor
      ? `<div class="rounded-2xl glass-light p-5"><p class="text-sm text-pine/60">Tu cupón de bienvenida</p><p class="font-serif text-2xl mt-1">${welcome ? '20% en tu primer brunch' : 'Canjeado'}</p><p class="text-sm text-pine/65 mt-2">Por haber llegado con la invitación de un amigo.</p></div>`
      : `<div class="rounded-2xl glass-light p-5"><p class="text-sm text-pine/60">Cupones ya usados</p><p class="font-serif text-5xl mt-1">${used}</p></div>`);

  $('#kpis').innerHTML = [
    ['Sellos acumulados', M.visits],
    ['Premios por canjear', K.avail + rp.length + (welcome ? 1 : 0)],
    ['Referidos', M.refs],
    ['Último sello', M.last || '—'],
    ['Próximo premio', K.next.t],
    ['Miembro desde', M.since]
  ].map(([a, b]) => `<div class="glass-light card p-6"><p class="text-sm text-pine/60">${a}</p><p class="font-serif text-3xl mt-2 leading-tight">${b}</p></div>`).join('');

  $('#nextTxt').textContent = `${K.next.faltan > 1 ? 'Te faltan ' + K.next.faltan + ' sellos' : 'Te falta 1 sello'} para: ${K.next.t}.`;
  $('#cycleTxt').textContent = `Ciclo ${K.c + 1} · sello ${K.r} de ${CONFIG.CYCLE_SIZE}. Cada ${CONFIG.CYCLE_SIZE} sellos los premios vuelven a empezar.${K.avail ? ' Tienes ' + K.avail + (K.avail > 1 ? ' premios' : ' premio') + ' por canjear con tu anfitrión.' : ''}`;
  window._ringPct = K.ring;

  const th = LIVE ? (M.themes || []) : [
    ['Colombia · Sabores & Brunch', 72],
    ['Italia · Dolce & Brunch', 55],
    ['Japón · Matcha & Brunch', 38],
    ['Francia · Pâtisserie & Brunch', 24]
  ];
  $('#themes').innerHTML = th.map(([n, v]) => `<div><div class="flex justify-between text-sm"><span>${esc(n)}</span><span>${v}%</span></div><div class="h-2 rounded-full bg-pine/10 mt-1"><div class="bar h-full rounded-full bg-gold th" data-w="${v}" style="width:0"></div></div></div>`).join('');

  $('#addVisit').classList.toggle('hidden', LIVE);
  $('#addRef').classList.toggle('hidden', LIVE);
  $('#qrBox').classList.toggle('hidden', !LIVE);

  if (LIVE && M.id) {
    $('#qrCode').textContent = M.id;
    $('#qr').innerHTML = '';
    try {
      new QRCode($('#qr'), { text: M.id, width: 150, height: 150, colorDark: '#0b0a09', colorLight: '#F4F1E8' });
    } catch (e) {}
  }
  if (tab === 'dash') animDash();
}

function animDash() {
  setTimeout(() => {
    $('#ring').style.strokeDashoffset = 327 * (1 - (window._ringPct || 0));
    $$('.th').forEach(b => { b.style.width = b.dataset.w + '%'; });
  }, 150);
}

let lastToggle = 0, flipT = 0;
const flipBook = () => {
  const bk = $('#book');
  bk.classList.add('flip');
  bk.style.transform = '';
  clearTimeout(flipT);
  flipT = setTimeout(() => bk.classList.remove('flip'), 1200);
};
const openBook = () => {
  opened = !opened;
  lastToggle = Date.now();
  flipBook();
  $('#book').classList.toggle('open', opened);
  if (opened) setTimeout(renderStamps, 500);
  else setTimeout(() => { if (!opened) $('#stamps').innerHTML = ''; }, 750);
};

/* grosor del pasaporte: hojas apiladas detrás de la página derecha */
(function(){
  const B = $('#book');
  for (let i = 6; i >= 1; i--) {
    const d = document.createElement('div');
    d.className = 'lay';
    d.style.transform = 'translateZ(' + (-i * 1.5) + 'px)';
    d.style.background = i % 2 ? '#e9e0ca' : '#d8ceb4';
    B.insertBefore(d, B.firstChild);
  }
  const bk = document.createElement('div');
  bk.className = 'lay back';
  bk.style.transform = 'translateZ(-11px)';
  B.insertBefore(bk, B.firstChild);
})();
$('#cover').addEventListener('click', e => {
  e.stopPropagation();
  if (Date.now() - lastToggle > 400) openBook();
});
/* el clic se escucha en todo el libro: con la capa de profundidad, la página queda detrás de la caja del libro */
$('#book').addEventListener('click', () => { if (opened && Date.now() - lastToggle > 700) openBook(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && opened) openBook(); });
$('#cover').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openBook();
  }
});

$('#addVisit').addEventListener('click', () => {
  if (LIVE || M.visits >= 25) return;
  M.visits++;
  M.last = 'Hoy';
  saveDemo();
  if (!opened) opened = true;
  renderMember();
  flipBook();
  $('#book').classList.add('open');
});

$('#addRef').addEventListener('click', () => {
  if (LIVE) return;
  M.refs++;
  saveDemo();
  renderMember();
});

$('#copyQr').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(M.id);
    $('#qrCopied').textContent = 'Código copiado';
  } catch (e) {
    $('#qrCopied').textContent = 'Mantén presionado el código para copiarlo';
  }
});

$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(M.code);
    $('#copied').textContent = 'Código copiado';
  } catch (e) {
    $('#copied').textContent = 'Selecciona y copia el código de arriba';
  }
});

/* Admin Charts */
function drawAdmin(k, ch, mo, v) {
  $('#aKpis').innerHTML = k.map(([a, b]) => `<div class="glass-light card p-6"><p class="text-sm text-pine/60">${a}</p><p class="font-serif text-3xl mt-2">${b}</p></div>`).join('');
  const mxc = Math.max(1, ...ch.map(c => c[1]));
  const tot = Math.max(1, ch.reduce((a, c) => a + c[1], 0));
  $('#channels').innerHTML = ch.length
    ? ch.map(([n, val]) => `<div><div class="flex justify-between text-sm"><span>${esc(n)}</span><span>${val} · ${Math.round((val / tot) * 100)}%</span></div><div class="h-2 rounded-full bg-cream/15 mt-1"><div class="bar h-full rounded-full bg-gold th" data-w="${(val / mxc) * 100}" style="width:0"></div></div></div>`).join('')
    : '<p class="text-sm text-cream/60">Aún no hay miembros.</p>';

  const mx = Math.max(10, ...v) * 1.15;
  const pts = v.map((y, i) => [40 + i * 104, 190 - (y / mx) * 170]);
  $('#line').innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4B982" stop-opacity=".45"/><stop offset="1" stop-color="#D4B982" stop-opacity="0"/></linearGradient></defs>
  <path d="M${pts.map(p => p.join(',')).join(' L')} L${pts[5][0]},190 L40,190Z" fill="url(#g)"/>
  <path d="M${pts.map(p => p.join(',')).join(' L')}" fill="none" stroke="#0b0a09" stroke-width="2.5" stroke-linejoin="round"/>
  ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#D4B982" stroke="#0b0a09" stroke-width="2"/><text x="${p[0]}" y="${p[1] - 12}" text-anchor="middle" font-size="12" fill="#0b0a09">${fmt(v[i])}</text><text x="${p[0]}" y="210" text-anchor="middle" font-size="12" fill="#0b0a09" opacity=".6">${mo[i]}</text>`).join('')}`;

  setTimeout(() => $$('#channels .th').forEach(b => { b.style.width = b.dataset.w + '%'; }), 150);
}

async function renderAdmin() {
  if (!LIVE) {
    drawAdmin(
      [
        ['Total de miembros', '2,184'],
        ['Sellos del mes', '1,236'],
        ['Tasa de clientes recurrentes', '61%'],
        ['Conversión de referidos', '27%'],
        ['Ingresos generados', 'COP ' + fmt(185400000)],
        ['Sellos por miembro', '3.4']
      ],
      [['Instagram', 34], ['Google', 21], ['Voz a voz', 18], ['Volantes', 11], ['Eventos corporativos', 9], ['Huéspedes del hotel', 7]],
      ['May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct'],
      [620, 745, 880, 960, 1090, 1236]
    );
    return;
  }

  const [m, vi] = await Promise.all([
    sb.from('miembros').select('id,fuente,referido_por'),
    sb.from('visitas').select('miembro_id,fecha')
  ]);
  if (m.error || vi.error) {
    $('#aKpis').innerHTML = '<p class="text-red-800">No se pudieron cargar los datos.</p>';
    return;
  }

  const per = {};
  vi.data.forEach(x => { per[x.miembro_id] = (per[x.miembro_id] || 0) + 1; });

  const bog = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
  const [Y, Mo] = bog.split('-').map(Number);
  const keys = [];
  const mo = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(Y, Mo - 1 - i, 1));
    keys.push(d.toISOString().slice(0, 7));
    mo.push(d.toLocaleDateString('es-CO', { month: 'short', timeZone: 'UTC' }));
  }

  const v = keys.map(k => vi.data.filter(x => x.fecha.startsWith(k)).length);
  const withV = Object.keys(per).length;
  const rep = Object.values(per).filter(n => n >= 2).length;
  const refd = m.data.filter(x => x.referido_por);
  const conv = refd.filter(x => per[x.id]).length;

  const cnt = {};
  m.data.forEach(x => { cnt[x.fuente] = (cnt[x.fuente] || 0) + 1; });
  const ch = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6);

  drawAdmin(
    [
      ['Total de miembros', fmt(m.data.length)],
      ['Sellos del mes', fmt(v[5])],
      ['Tasa de clientes recurrentes', withV ? Math.round((rep / withV) * 100) + '%' : '—'],
      ['Conversión de referidos', refd.length ? Math.round((conv / refd.length) * 100) + '%' : '—'],
      ['Ingresos (est.)', 'COP ' + fmt(vi.data.length * CONFIG.TICKET_PRICE_COP)],
      ['Sellos por miembro', m.data.length ? (vi.data.length / m.data.length).toFixed(1) : '0']
    ],
    ch,
    mo,
    v
  );
}

/* hero: burbujas de champagne. Ajuste DPI para móviles (Android/iOS) y revalidación de tamaño */
(function(){
  const c=$('#bubbles'),x=c.getContext('2d');if(!c||!x)return;
  let w=0,h=0,bs=[],lw=0,last=0,vis=true;
  const coarse=matchMedia('(pointer:coarse)').matches,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mk=r=>({x:Math.random()*w,y:r?Math.random()*h:h+20,r:Math.random()*3.6+1.4,v:Math.random()*.38+.15,p:Math.random()*6,a:Math.random()*.45+.22});
  const size=()=>{
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const cw=c.offsetWidth||innerWidth;
    const ch=c.offsetHeight||innerHeight;
    if(!cw||!ch)return;
    w=cw;h=ch;lw=w;
    c.width=Math.round(w*dpr);
    c.height=Math.round(h*dpr);
    x.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.max(24,Math.min(coarse?42:68,Math.round(w/14)));
    bs=Array.from({length:count},()=>mk(true));
  };
  window._resizeBubbles=size;
  size();
  setTimeout(size,180);
  addEventListener('resize',()=>{
    if(Math.abs((c.offsetWidth||innerWidth)-lw)>40){size();return}
    const nh=c.offsetHeight||innerHeight;
    if(nh&&nh!==h){
      const dpr=Math.min(window.devicePixelRatio||1,2);
      h=nh;c.height=Math.round(h*dpr);x.setTransform(dpr,0,0,dpr,0,0);
    }
  });
  new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(c);
  (function f(t){
    if(!w||!h)size();
    const dt=Math.min(.05,(t-last)/1000||.016),k=dt*60*(coarse?.75:1);last=t;
    if(vis&&w&&h){
      x.clearRect(0,0,w,h);
      bs.forEach((b,i)=>{
        if(!reduce){b.y-=b.v*k;b.x+=Math.sin(t/1800+b.p)*.28*k}
        if(b.y<-20)bs[i]=mk(false);
        x.beginPath();x.arc(b.x,b.y,b.r,0,Math.PI*2);
        x.strokeStyle=`rgba(241,227,187,${b.a})`;x.lineWidth=1.1;x.stroke();
        x.fillStyle=`rgba(212,185,130,${b.a*.24})`;x.fill();
      });
    }
    requestAnimationFrame(f);
  })(0);
})();

/* scroll story: la tapa gira en 3D sobre el lomo. El avance se suaviza y tiene velocidad máxima, para que un gesto brusco con el dedo no "salte" */
(function(){
  const s=$('#story'),stage=s.querySelector('.stage'),B=$('#sBook'),cv=$('#sCover'),gr=$('#sGround'),c1=$('#cap1'),c2=$('#cap2'),bar=$('#sBar'),sts=$$('#sStamps .st');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:760px)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,coarse=matchMedia('(pointer:coarse)').matches;
  const cl=v=>Math.max(0,Math.min(1,v)),ss=v=>v*v*(3-2*v);
  for(let i=6;i>=1;i--){const d=document.createElement('div');d.className='lay';d.style.transform='translateZ('+(-i*1.5)+'px)';d.style.background=i%2?'#e9e0ca':'#d8ceb4';B.insertBefore(d,B.firstChild)}
  const bk=document.createElement('div');bk.className='lay back';bk.style.transform='translateZ(-11px)';B.insertBefore(bk,B.firstChild);
  sts.forEach((el,i)=>el.style.setProperty('--d',(i*.16)+'s'));
  let shown=false,tx=0,ty=0,cx=0,cy=0,raf=0,last=0,pd=0,vis=true;
  /* usa la altura estable del escenario (100svh), no innerHeight, que cambia al ocultarse la barra del navegador */
  function read(){const r=s.getBoundingClientRect(),span=r.height-stage.offsetHeight;return{p:span>0?cl(-r.top/span):0,near:r.bottom>-120&&r.top<innerHeight+120}}
  function render(p){
    const t=ss(cl((p-.1)/.5)),g=ss(cl((p-.02)/.72)),w=wide.matches;
    const ang=-180*t,sx=w?B.offsetWidth/2*ss(cl((p-.12)/.5)):0;
    const rx=(reduce?0:11*(1-g))+cy,ry=(reduce?0:-30*(1-g))+cx;
    B.style.transform='translate3d('+sx.toFixed(1)+'px,0,0) rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)';
    cv.style.setProperty('--a',ang.toFixed(2)+'deg');
    cv.style.setProperty('--cs',(Math.abs(Math.sin(ang*Math.PI/180))*.55).toFixed(3));
    cv.style.setProperty('--fade',w?1:cl(1-(t-.72)/.26).toFixed(3));
    B.style.setProperty('--sh',(.5+ry/70+t*.3).toFixed(3));
    gr.style.transform='translateX('+sx.toFixed(1)+'px) scaleX('+(1+t*.9).toFixed(3)+')';
    const on=p>.68;if(on!==shown){shown=on;sts.forEach(e=>e.classList.toggle('earned',on))}
    c1.style.opacity=cl(1-t*2.4);c1.style.transform='translateY('+(t*-14)+'px)';
    const u=cl((t-.6)/.4);c2.style.opacity=u;c2.style.transform='translateY('+((1-u)*14)+'px)';
    bar.style.transform='translateX(-50%) scaleX('+p+')';
  }
  function frame(now){
    raf=0;
    const dt=Math.min(.05,(now-last)/1000||.016);last=now;
    const o=read(),d=o.p-pd;let busy=false;
    if(reduce||!o.near){pd=o.p}
    else if(Math.abs(d)>.0004){
      const k=1-Math.exp(-dt/(coarse?.18:.09)),cap=dt*(coarse?.8:2.2);
      pd+=Math.max(-cap,Math.min(cap,d*k));busy=true;
    }else pd=o.p;
    if(Math.abs(tx-cx)>.01||Math.abs(ty-cy)>.01){cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;busy=true}
    if(o.near)render(pd);
    if(busy)raf=requestAnimationFrame(frame);
  }
  const req=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}};
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
  addEventListener('hashchange',()=>setTimeout(()=>{pd=read().p;req()},60));
  if(fine&&!reduce){
    new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(s);
    addEventListener('pointermove',e=>{if(!vis)return;tx=(e.clientX/innerWidth-.5)*8;ty=-(e.clientY/innerHeight-.5)*5;req()},{passive:true});
  }
  pd=read().p;render(pd);
})();

/* Cinematic (etapa 1): video del hero y escenas con frases gigantes sincronizadas al scroll */
(function initCinema() {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const coarse = matchMedia('(pointer:coarse)').matches;
  const mob = matchMedia('(max-width:759px)');
  const saver = navigator.connection && navigator.connection.saveData;
  const cl = v => Math.max(0, Math.min(1, v));
  const ss = v => v * v * (3 - 2 * v);

  /* carga el video solo si existe el archivo; si no, se queda el fondo de color */
  const attach = v => {
    if (!v || v.dataset.on || saver) return;
    v.dataset.on = '1';
    v.src = (mob.matches && v.dataset.srcM) || v.dataset.src;
    v.addEventListener('loadeddata', () => {
      v.classList.add('ok');
      const sc = v.closest('.sc');
      if (sc) sc.classList.add('has-media');
      if (!reduce && v.dataset.auto !== '0') v.play().catch(() => {});
    }, { once: true });
    v.load();
  };

  const hv = $('#heroVid');
  attach(hv);
  if (hv) new IntersectionObserver(es => {
    if (!hv.classList.contains('ok') || reduce) return;
    if (es[0].isIntersecting) hv.play().catch(() => {}); else hv.pause();
  }).observe(hv);

  const sec = $('#scenes');
  if (!sec) return;
  const stage = sec.querySelector('.stage');
  const scs = $$('#scenes .sc'), n = scs.length;
  const lines = scs.map(sc => [...sc.querySelectorAll('.ln>span')]);
  const vids = scs.map(sc => sc.querySelector('.media'));
  const arts = scs.map(sc => sc.querySelector('.art'));
  const route = $('#route'), plane = $('#plane'), pins = $$('#scenes .pin'), ms = $$('#scenes .m');
  const RL = route ? route.getTotalLength() : 1;
  const pf = pins.map(p => {
    let best = 0, bd = 1e9;
    for (let t = 0; t <= 1; t += 0.01) {
      const pt = route.getPointAtLength(t * RL), dd = (pt.x - +p.dataset.x) ** 2 + (pt.y - +p.dataset.y) ** 2;
      if (dd < bd) { bd = dd; best = t; }
    }
    return best;
  });
  const artUpdate = (i, art, q) => {
    if (i === 0) {
      art.style.setProperty('--d', ss(cl((q + 0.35 - 0.02) / 0.5)).toFixed(3));
      art.style.setProperty('--e', ss(cl((q - 0.12) / 0.5)).toFixed(3));
    } else if (i === 1) {
      const d = ss(cl((q - 0.04) / 0.62));
      art.style.setProperty('--d', d.toFixed(3));
      const p0 = route.getPointAtLength(d * RL), p1 = route.getPointAtLength(Math.min(RL, d * RL + 2)), p2 = route.getPointAtLength(Math.max(0, d * RL - 2));
      const ang = Math.atan2(p1.y - p2.y, p1.x - p2.x) * 180 / Math.PI + 90;
      plane.setAttribute('transform', 'translate(' + p0.x.toFixed(1) + ' ' + p0.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
      pins.forEach((p, k) => { p.style.opacity = ss(cl((d - pf[k] + 0.08) / 0.12)).toFixed(3); });
    } else {
      art.style.setProperty('--d', ss(cl((q - 0.04) / 0.5)).toFixed(3));
      const u = cl((q - 0.1) / 0.7);
      ms.forEach((m, k) => {
        const v = ss(cl(u * 5 - k));
        m.querySelector('.fs').style.opacity = (v * 0.14).toFixed(3);
        m.querySelector('.rays').style.opacity = v.toFixed(3);
        m.querySelector('.num').style.opacity = (0.55 + 0.45 * v).toFixed(3);
      });
    }
  };
  new IntersectionObserver(es => { if (es[0].isIntersecting) vids.forEach(attach); }, { rootMargin: '150% 0px' }).observe(sec);

  let pd = 0, raf = 0, last = 0;
  const read = () => {
    const r = sec.getBoundingClientRect(), span = r.height - stage.offsetHeight;
    return { p: span > 0 ? cl(-r.top / span) : 0, near: r.bottom > -120 && r.top < innerHeight + 120, bottom: r.bottom };
  };
  function render(p, onScreen) {
    let light = false;
    scs.forEach((sc, i) => {
      const q = p * n - i;
      const a = (i === 0 ? 1 : ss(cl(q / 0.16))) * (1 - (i === n - 1 ? 0 : ss(cl((q - 0.84) / 0.16))));
      sc.style.opacity = a.toFixed(3);
      sc.style.visibility = a > 0.01 ? 'visible' : 'hidden';
      sc.classList.toggle('on', a > 0.02);
      if (a > 0.01 && arts[i]) artUpdate(i, arts[i], q);
      const x = i === n - 1 ? 0 : ss(cl((q - 0.84) / 0.16));
      lines[i].forEach((el, j) => {
        const e = i === 0 ? 1 : ss(cl((q - 0.03 - j * 0.07) / 0.2));
        el.style.transform = 'translate3d(0,' + ((1 - e) * 105 - x * 50).toFixed(1) + '%,0)';
      });
      const v = vids[i];
      if (v) {
        const k = cl(q);
        v.style.transform = 'scale(' + (1.18 - 0.18 * k).toFixed(3) + ') translate3d(0,' + (-k * 3).toFixed(2) + '%,0)';
        if (v.classList.contains('ok') && !reduce) {
          if (a > 0.02) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
        }
      }
      if (a > 0.5 && sc.classList.contains('lt') && !sc.classList.contains('has-media')) light = true;
    });
    document.body.classList.toggle('nav-dark', onScreen && light);
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const o = read();
    let busy = false;
    if (reduce || !o.near) pd = o.p;
    else {
      const d = o.p - pd;
      if (Math.abs(d) > 0.0004) {
        const k = 1 - Math.exp(-dt / (coarse ? 0.16 : 0.08)), cap = dt * (coarse ? 0.9 : 2.4);
        pd += Math.max(-cap, Math.min(cap, d * k));
        busy = true;
      } else pd = o.p;
    }
    if (o.near) render(pd, o.bottom > 70); else document.body.classList.remove('nav-dark');
    if (busy) raf = requestAnimationFrame(frame);
  }
  const req = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  addEventListener('hashchange', () => setTimeout(() => { pd = read().p; req(); }, 60));
  pd = read().p;
  render(pd, false);
})();

/* 3D Tilt on Desktop Cards */
(function initTilt() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let cur = null;
  const off = el => { if (el) el.style.transform = ''; };
  addEventListener('pointermove', e => {
    const el = e.target.closest ? e.target.closest('.card,.tilt') : null;
    if (cur && cur !== el) { off(cur); cur = null; }
    if (!el) return;
    cur = el;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const isBook = el.classList.contains('book');
    if (isBook && el.classList.contains('flip')) { off(el); cur = null; return; }
    const m = el.classList.contains('tilt') ? 10 : isBook ? 5 : 6;
    el.style.transform = (isBook ? '' : 'perspective(1000px) ') + `rotateX(${(-y * m).toFixed(2)}deg) rotateY(${(x * m).toFixed(2)}deg)`;
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    if (cur && !cur.contains(e.relatedTarget)) { off(cur); cur = null; }
  });
})();

/* Supabase Auth, Member Data & Host Station */
let sb = null, sess = null, isStaff = false, scanner = null;
if (LIVE) sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

const errEs = m => {
  if (/already registered|already been registered/i.test(m)) return 'Ese correo ya está registrado. Ingresa o recupera tu contraseña.';
  if (/rate limit|too many/i.test(m)) return 'Demasiados intentos. Espera unos minutos e intenta de nuevo.';
  if (/password/i.test(m)) {
    const n = m.match(/at least (\d+) characters/i), req = [];
    if (m.includes('abcdefghijklmnopqrstuvwxyz')) req.push('una minúscula');
    if (m.includes('ABCDEFGHIJKLMNOPQRSTUVWXYZ')) req.push('una mayúscula');
    if (m.includes('0123456789')) req.push('un número');
    if (m.includes('!@#')) req.push('un símbolo');
    if (req.length) return 'Tu contraseña debe incluir al menos: ' + req.join(', ') + '.';
    if (n) return 'Tu contraseña debe tener al menos ' + n[1] + ' caracteres.';
    if (/pwned|leak|breach|compromis/i.test(m)) return 'Esa contraseña apareció en filtraciones de datos. Elige otra.';
    return 'La contraseña no cumple los requisitos. Prueba con una más larga y mezcla letras, números y símbolos. (' + m + ')';
  }
  if (/invalid.*email|email.*invalid/i.test(m)) return 'El correo no es válido.';
  return 'No pudimos completar la acción. Intenta de nuevo. (' + m + ')';
};

const say = (el, t, ok) => {
  el.textContent = t;
  el.classList.remove('hidden');
  el.classList.toggle('text-red-800', !ok);
  el.classList.toggle('text-pine', !!ok);
};

function navUpdate() {
  const li = !!sess;
  $('#navAuth').textContent = li ? 'Cerrar sesión' : 'Ingresar';
  $('#navJoin').textContent = li ? 'Mi pasaporte' : 'Únete al club';
  $('#navJoin').setAttribute('href', li ? '#member' : '#join');
  $('#navStaff').classList.toggle('gone', !isStaff);
  $('#navAdmin').classList.toggle('gone', !isStaff);
}

async function refreshSession() {
  if (!LIVE) return;
  try {
    const { data } = await sb.auth.getSession();
    sess = data.session;
    isStaff = false;
    if (sess) {
      const r = await sb.from('roles_staff').select('user_id').eq('user_id', sess.user.id).maybeSingle();
      isStaff = !!r.data;
    }
  } catch (e) {
    sess = null;
    isStaff = false;
  }
  navUpdate();
}

$('#navAuth').addEventListener('click', async e => {
  if (LIVE && sess) {
    e.preventDefault();
    await sb.auth.signOut();
    sess = null;
    isStaff = false;
    clearLocalSessionState();
    navUpdate();
    location.hash = '#home';
  }
});

$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const le = $('#lerr');
  if (!LIVE) {
    location.hash = '#member';
    return;
  }
  const btn = $('#loginBtn');
  btn.disabled = true;
  const { error } = await sb.auth.signInWithPassword({
    email: $('#lem').value.trim(),
    password: $('#lpw').value
  });
  btn.disabled = false;
  if (error) {
    say(le, /not confirmed/i.test(error.message) ? 'Primero confirma tu correo. Revisa tu bandeja de entrada.' : 'El correo o la contraseña no son correctos.', false);
    return;
  }
  await refreshSession();
  location.hash = isStaff ? '#staff' : '#member';
});

$('#forgot').addEventListener('click', async () => {
  const em = $('#lem').value.trim(), le = $('#lerr');
  if (!em) {
    say(le, 'Escribe primero tu correo arriba.', false);
    return;
  }
  if (!LIVE) {
    say(le, 'Modo demo: no se envió nada.', true);
    return;
  }
  const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin });
  say(le, error ? errEs(error.message) : 'Si ese correo está registrado, te llegará un enlace para restablecer tu contraseña.', !error);
});

function showRecovery() {
  $('#loginForm').classList.add('hidden');
  $('#recForm').classList.remove('hidden');
}

$('#recForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p = $('#npw').value;
  if (p.length < 8) {
    say($('#lerr'), 'Usa al menos 8 caracteres.', false);
    return;
  }
  const { error } = await sb.auth.updateUser({ password: p });
  if (error) {
    say($('#lerr'), errEs(error.message), false);
    return;
  }
  $('#recForm').classList.add('hidden');
  $('#loginForm').classList.remove('hidden');
  location.hash = '#member';
});

const fromEmail = /access_token/.test(LANDED);
if (LIVE) {
  sb.auth.onAuthStateChange(ev => {
    setTimeout(async () => {
      await refreshSession();
      if (ev === 'PASSWORD_RECOVERY') {
        location.hash = '#login';
        showRecovery();
        return;
      }
      const cur = (location.hash || '#home').slice(1);
      if (ev === 'SIGNED_IN' && (cur === 'login' || cur === 'join' || (fromEmail && !window._done))) {
        window._done = 1;
        location.hash = '#member';
      }
      if (ev === 'SIGNED_OUT' && ['member', 'staff', 'admin'].includes(cur)) {
        clearLocalSessionState();
        location.hash = '#home';
      }
    }, 0);
  });
}

async function loadMe() {
  if (!LIVE || !sess) return;
  const uid = sess.user.id;
  const [p, v, c, r] = await Promise.all([
    sb.from('miembros').select('nombre,apellido,codigo_referido,creado,referido_por').eq('id', uid).maybeSingle(),
    sb.from('visitas').select('fecha,tema').eq('miembro_id', uid).order('fecha', { ascending: true }),
    sb.from('canjes').select('hito,tipo').eq('miembro_id', uid),
    sb.rpc('mis_referidos')
  ]);
  const pr = p.data || { nombre: sess.user.email, apellido: '', codigo_referido: '—', creado: sess.user.created_at };
  const list = v.data || [];
  const cnt = {};
  list.forEach(x => { cnt[x.tema] = (cnt[x.tema] || 0) + 1; });
  const themes = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, n]) => {
    const s = STAMPS.find(x => x.country === t || x.alt === t);
    return [s ? `${s.country} · ${s.theme}` : t, Math.round((n / list.length) * 100)];
  });
  const lastD = list.length
    ? new Date(list[list.length - 1].fecha + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', month: 'short', day: 'numeric' })
    : 'Aún sin sellos';

  M = {
    id: uid,
    name: `${pr.nombre} ${pr.apellido}`.trim(),
    first: pr.nombre,
    since: new Date(pr.creado).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }),
    visits: list.length,
    refs: r.data || 0,
    code: pr.codigo_referido,
    last: lastD,
    list,
    themes,
    canjes: (c.data || []).filter(x => x.tipo === 'visita').map(x => x.hito),
    canjesRef: (c.data || []).filter(x => x.tipo === 'referido').map(x => x.hito),
    canjesBien: (c.data || []).filter(x => x.tipo === 'bienvenida').map(x => x.hito),
    refPor: pr.referido_por || null
  };
}

/* Host Station */
$('#sTema').innerHTML = STAMPS.map(s => `<option value="${s.country}">${s.country} · ${s.theme}</option>`).join('');
try {
  const t = sessionStorage.getItem('bp_tema');
  if (t) $('#sTema').value = t;
} catch (e) {}

function stopScan() {
  if (scanner) {
    const s = scanner;
    scanner = null;
    s.stop().catch(() => {}).finally(() => {
      try { s.clear(); } catch (e) {}
    });
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const errCupon = e => {
  const m = String((e && e.message) || '');
  if (/SIN_SELLO_HOY/.test(m)) return 'Primero sella la visita de hoy a este miembro.';
  if (/UN_CUPON_POR_VISITA/.test(m)) return 'Este miembro ya usó un cupón de 20% hoy. Solo se permite uno por visita.';
  if (/FACTURA_REQUERIDA_CUPON/.test(m)) return 'Falta el n.º de factura o cuenta.';
  if (e && e.code === '23505') return 'Este premio ya estaba canjeado.';
  return 'No se pudo canjear: ' + m;
};

async function showMember(id, msg) {
  const out = $('#sOut');
  $('#sMsg').textContent = '';
  const [mm, cc, cj, rf] = await Promise.all([
    sb.from('miembros').select('nombre,apellido,referido_por').eq('id', id).maybeSingle(),
    sb.from('visitas').select('id', { count: 'exact', head: true }).eq('miembro_id', id),
    sb.from('canjes').select('hito,tipo').eq('miembro_id', id),
    sb.rpc('referidos_de', { p_id: id })
  ]);
  const n = cc.count || 0;
  const refs = rf.data || 0;
  const cjs = cj.data || [];
  const has = (t, hh) => cjs.some(x => x.tipo === t && x.hito === hh);

  let by = '';
  if (mm.data && mm.data.referido_por) {
    const r = await sb.from('miembros').select('nombre,apellido').eq('id', mm.data.referido_por).maybeSingle();
    if (r.data) by = `${r.data.nombre} ${r.data.apellido}`;
  }

  const all = cyc(n, cjs.filter(x => x.tipo === 'visita').map(x => x.hito), REWARDS).pending.map(p => ({
    tipo: 'visita', a: p.a, t: p.t, u: `sello ${p.a}`
  }));
  for (let k = 1; k <= refs; k++) {
    if (!has('referido', k)) all.push({ tipo: 'referido', a: k, t: '20% de descuento (su amigo ya nos visitó)', u: `referido ${k}` });
  }
  if (by && n <= 1 && !has('bienvenida', 1)) {
    all.push({ tipo: 'bienvenida', a: 1, t: `20% de bienvenida (invitado por ${by})`, u: 'cupón de bienvenida' });
  }

  const nm = mm.data ? `${mm.data.nombre} ${mm.data.apellido}` : 'miembro';
  out.innerHTML = `${esc(msg)}: <b>${esc(nm)}</b> · sellos ${n} · amigos referidos ${refs}${by ? ' · invitado por ' + esc(by) : ''}` +
    all.map((p, i) => `<div class="mt-3 flex items-center justify-between gap-3 border-t border-pine/10 pt-3"><span>Premio: <b>${esc(p.t)}</b> <span class="text-pine/55">(${esc(p.u)})</span></span><button class="btn btn-pine !py-2 !px-4 text-sm" data-i="${i}">Canjear</button></div>`).join('');

  out.querySelectorAll('button[data-i]').forEach(b => {
    b.onclick = async () => {
      const p = all[+b.dataset.i];
      const cup = p.tipo !== 'visita';
      const fac = $('#factura').value.trim();
      const msgEl = $('#sMsg');
      if (cup && !fac) {
        msgEl.textContent = 'Escribe arriba el n.º de factura o cuenta para canjear este cupón.';
        $('#factura').focus();
        return;
      }
      b.disabled = true;
      const rec = { miembro_id: id, tipo: p.tipo, hito: p.a };
      if (cup) rec.factura = fac;
      const r = await sb.from('canjes').insert(rec);
      if (r.error) {
        b.disabled = false;
        msgEl.textContent = errCupon(r.error);
        return;
      }
      msgEl.textContent = '';
      if (cup) $('#factura').value = '';
      b.replaceWith(document.createTextNode('Canjeado'));
    };
  });
}

async function stampMember(id) {
  const out = $('#sOut');
  const tema = $('#sTema').value;
  const fac = $('#factura').value.trim();
  id = id.trim();

  if (!UUID.test(id)) {
    out.textContent = 'Ese código no es válido.';
    return;
  }
  $('#manual').value = id;
  try { sessionStorage.setItem('bp_tema', tema); } catch (e) {}

  const [m0, c0] = await Promise.all([
    sb.from('miembros').select('referido_por').eq('id', id).maybeSingle(),
    sb.from('visitas').select('id', { count: 'exact', head: true }).eq('miembro_id', id)
  ]);

  if (m0.data && m0.data.referido_por && (c0.count || 0) === 0 && !fac) {
    await showMember(id, 'Primera visita de un referido: escribe el n.º de factura y toca Sellar');
    $('#factura').focus();
    return;
  }

  const fecha = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
  const { error } = await sb.from('visitas').insert({ miembro_id: id, tema, fecha, factura: fac || null });
  const dup = error && error.code === '23505';
  if (error && !dup) {
    out.textContent = /FACTURA_REQUERIDA/.test(error.message) ? 'Falta el n.º de factura.' : 'No se pudo sellar: ' + error.message;
    return;
  }
  if (!error) $('#factura').value = '';
  await showMember(id, dup ? 'Este miembro ya tiene el sello de hoy' : 'Sello agregado');
}

$('#scanBtn').addEventListener('click', () => {
  if (!LIVE) {
    $('#sOut').textContent = 'Modo demo: conecta Supabase primero.';
    return;
  }
  if (scanner) {
    stopScan();
    return;
  }
  scanner = new Html5Qrcode('reader');
  scanner.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: 220 },
    txt => {
      stopScan();
      stampMember(txt);
    }
  ).catch(() => {
    scanner = null;
    $('#sOut').textContent = 'La cámara no está disponible. Pega el código abajo.';
  });
});

$('#lookBtn').addEventListener('click', () => {
  const id = $('#manual').value.trim();
  if (!LIVE) {
    $('#sOut').textContent = 'Modo demo: conecta Supabase primero.';
    return;
  }
  if (!UUID.test(id)) {
    $('#sOut').textContent = 'Ese código no es válido.';
    return;
  }
  showMember(id, 'Consulta');
});

$('#manualBtn').addEventListener('click', () => {
  if (LIVE) stampMember($('#manual').value);
  else $('#sOut').textContent = 'Modo demo: conecta Supabase primero.';
});

/* Bootstrap */
(async () => {
  await refreshSession();
  route();
})();
