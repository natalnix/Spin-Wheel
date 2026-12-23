const $ = id => document.getElementById(id);
const KEY = 'spinwheel-v1';
const COL = ['#4a2fe0', '#ff5d73', '#ffc531', '#12a594', '#ff8a3d', '#2b8ae6'];

let S = {
  names: 'Andi\nBudi\nCitra\nDewi\nEko\nFitri\nGilang\nHana',
  remove: true,
  auto: false,
  prizes: [
    { n: 'Hadiah utama', q: 1 },
    { n: 'Voucher belanja', q: 3 }
  ],
  wins: []
};

try {
  S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)));
} catch (e) {}

let angle = 0;
let busy = false;
let shot = null;
let confirmReset = false;
let confirmWipe = false;

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
};

const people = () => S.names.split('\n').map(s => s.trim()).filter(Boolean);
const pool = () => people();
const next = () => S.prizes.findIndex((p, i) => S.wins.filter(w => w.i === i).length < p.q);

function draw() {
  const c = $('wheel').getContext('2d');
  const list = pool();
  const n = list.length || 1;
  const a = 2 * Math.PI / n;

  c.clearRect(0, 0, 800, 800);
  c.save();
  c.translate(400, 400);
  c.rotate(angle);

  for (let i = 0; i < n; i++) {
    let k = i % COL.length;
    if (i === n - 1 && k === 0 && n > 1) k = 3;

    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 385, i * a, (i + 1) * a);
    c.fillStyle = COL[k];
    c.fill();

    if (list.length && n <= 80) {
      c.save();
      c.rotate((i + 0.5) * a);
      c.fillStyle = k === 2 ? '#1b1646' : '#fff';

      let size = Math.max(12, Math.min(34, 900 / n));
      c.font = `600 ${size}px 'Bricolage Grotesque', sans-serif`;
      c.textAlign = 'right';
      c.textBaseline = 'middle';

      let t = list[i];
      while (c.measureText(t).width > 285 && size > 14) {
        size--;
        c.font = `600 ${size}px 'Bricolage Grotesque', sans-serif`;
      }
      if (c.measureText(t).width > 285) {
        while (c.measureText(t + '…').width > 285) t = t.slice(0, -1);
        t += '…';
      }

      c.fillText(t, 360, 0);
      c.restore();
    }
  }

  c.restore();

  c.beginPath();
  c.arc(400, 400, 388, 0, 7);
  c.lineWidth = 18;
  c.strokeStyle = '#ffc531';
  c.stroke();

  c.beginPath();
  c.arc(400, 400, 52, 0, 7);
  c.fillStyle = '#fff';
  c.fill();
  c.stroke();
}

function status() {
  const i = next();
  const p = S.prizes[i];
  const left = people().length;
  const out = S.wins.filter(w => (S.remove && w.removed !== false) || w.removed).length;
  const need = p ? p.q - S.wins.filter(w => w.i === i).length : 0;

  $('total').textContent = left + out;
  $('won').textContent = S.wins.length;
  $('left').textContent = left;

  $('now').textContent = !p
    ? 'Semua hadiah sudah diundi.'
    : !left
      ? 'Peserta sudah habis.'
      : `Putaran berikutnya: ${p.n}, ${Math.min(need, left)} pemenang sekaligus` + (left < need ? ` (peserta kurang dari ${need})` : '');

  $('count').textContent = `Peserta (${left})`;
  $('spin').disabled = busy || !p || !people().length;

  $('list').replaceChildren(...S.wins.map(w => {
    const li = document.createElement('li');
    li.textContent = `${w.name}: ${w.prize}`;
    return li;
  }));

  draw();
}

function prizes() {
  $('prizes').replaceChildren(...S.prizes.map((p, i) => {
    const row = document.createElement('div');
    row.className = 'row';

    const mk = (cls, type, val, label) => {
      const e = document.createElement('input');
      e.className = cls;
      e.type = type;
      e.value = val;
      e.setAttribute('aria-label', label);
      row.append(e);
      return e;
    };

    mk('n', 'text', p.n, 'Nama hadiah').oninput = e => {
      p.n = e.target.value;
      save();
      status();
    };

    const q = mk('q', 'number', p.q, 'Jumlah pemenang');
    q.min = 1;
    q.oninput = e => {
      p.q = Math.max(1, parseInt(e.target.value) || 1);
      save();
      status();
    };

    const x = document.createElement('button');
    x.textContent = 'Hapus';
    x.disabled = S.wins.length > 0;
    x.onclick = () => {
      S.prizes.splice(i, 1);
      save();
      prizes();
      status();
    };
    row.append(x);

    return row;
  }));
}

function rand(n) {
  const u = new Uint32Array(1);
  const lim = 4294967296 - (4294967296 % n);
  do crypto.getRandomValues(u);
  while (u[0] >= lim);
  return u[0] % n;
}

function lock(v) {
  busy = v;
  document.querySelectorAll('input, textarea, #add, #reset, #wipe, #prizes button').forEach(e => {
    e.disabled = v;
  });
}

$('spin').onclick = () => {
  const list = pool();
  const i = next();
  if (busy || i < 0 || !list.length) return;

  const cand = list.map((_, j) => j).filter(j => S.remove || !S.wins.some(x => x.i === i && x.name === list[j]));
  const need = S.prizes[i].q - S.wins.filter(x => x.i === i).length;
  const picks = [];

  while (picks.length < need && cand.length) {
    picks.push(cand.splice(rand(cand.length), 1)[0]);
  }

  if (!picks.length) {
    $('now').textContent = 'Tidak ada peserta lain untuk hadiah ini.';
    return;
  }

  const w = picks[0];
  const a = 2 * Math.PI / list.length;
  const from = angle;
  const target = 1.5 * Math.PI - (w + 0.2 + Math.random() * 0.6) * a;
  const dist = ((target - from) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) + 12 * Math.PI;
  const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 5000;
  const t0 = performance.now();

  lock(true);
  status();

  requestAnimationFrame(function step(t) {
    const k = Math.min(1, (t - t0) / dur);
    angle = from + dist * (1 - Math.pow(1 - k, 4));
    draw();
    if (k < 1) return requestAnimationFrame(step);
    setTimeout(() => win(picks.map(j => list[j]), i), 600);
  });
};

function win(names, i) {
  const prize = S.prizes[i].n;
  const l = people();
  const rows = names.map(name => ({ name, prize, i, removed: S.remove }));

  S.wins.push(...rows);

  if (S.remove) {
    names.forEach(n => l.splice(l.indexOf(n), 1));
    S.names = l.join('\n');
    $('names').value = S.names;
  }

  save();
  lock(false);
  prizes();
  status();
  show(rows, 'Selamat kepada pemenang', prize);

  if (S.auto) download();
}

function show(rows, title, prize) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const F = "'Bricolage Grotesque', sans-serif";
  const cols = rows.length > 8 ? 2 : 1;
  const cw = cols === 2 ? 470 : 920;
  const size = rows.length === 1 ? 110 : rows.length <= 8 ? 60 : 38;

  const wrap = (s, px, max) => {
    g.font = `800 ${px}px ${F}`;
    const out = [''];
    for (const word of String(s).split(/\s+/)) {
      let k = out.length - 1;
      const t = out[k] ? out[k] + ' ' + word : word;
      if (g.measureText(t).width <= max) {
        out[k] = t;
        continue;
      }
      if (out[k]) out.push('');
      for (const ch of word) {
        k = out.length - 1;
        if (g.measureText(out[k] + ch).width > max) out.push(ch);
        else out[k] += ch;
      }
    }
    return out;
  };

  const head = prize ? wrap(prize, 60, 920) : [];
  const items = rows.map((r, k) => wrap((rows.length > 1 ? `${k + 1}. ` : '') + r.name + (prize ? '' : `: ${r.prize}`), size, cw));
  const blocks = [];

  for (let k = 0; k < items.length; k += cols) {
    const set = items.slice(k, k + cols);
    blocks.push({
      set,
      h: Math.max(...set.map(x => x.length)) * size * 1.2 + 24
    });
  }

  const body = blocks.reduce((s, b) => s + b.h, 0);
  const top = 250 + head.length * 72;

  c.width = 1080;
  c.height = Math.max(1080, top + body + 180);

  g.fillStyle = '#1b1646';
  g.fillRect(0, 0, 1080, c.height);

  g.strokeStyle = '#ffc531';
  g.lineWidth = 24;
  g.strokeRect(30, 30, 1020, c.height - 60);

  const text = (s, y, px, color, wt = 800, x = 540) => {
    g.fillStyle = color;
    g.textAlign = 'center';
    g.font = `${wt} ${px}px ${F}`;
    g.fillText(s, x, y, 940);
  };

  text(title, 150, 52, '#fff', 600);
  head.forEach((s, k) => text(s, 240 + k * 72, 60, '#c9cbee'));

  let y = top + Math.max(0, (c.height - top - 150 - body) / 2);
  for (const b of blocks) {
    b.set.forEach((lines, col) => {
      lines.forEach((s, k) => {
        text(s, y + size + k * size * 1.2, size, '#ffc531', 800, b.set.length === 1 ? 540 : col ? 800 : 280);
      });
    });
    y += b.h;
  }

  text(new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }), c.height - 90, 34, '#c9cbee', 400);

  shot = {
    url: c.toDataURL('image/png'),
    canvas: c,
    file: `pemenang-${S.wins.length}.png`
  };

  $('shot').src = shot.url;
  $('shot').alt = rows.map(r => `${r.name}: ${r.prize}`).join(', ');
  $('msg').textContent = 'Gambar hasil bisa disimpan, atau langsung screenshot layar ini.';
  if (!$('dlg').open) $('dlg').showModal();
}

function download() {
  const s = shot;
  if (!s) return;
  try {
    const a = document.createElement('a');
    a.href = s.url;
    a.download = s.file;
    a.click();
    $('msg').textContent = 'Gambar disimpan.';
  } catch (e) {
    $('msg').textContent = 'Gambar belum tersimpan. Coba tekan Simpan gambar, atau screenshot layar ini.';
  }
}

$('save').onclick = download;
$('close').onclick = () => $('dlg').close();
$('all').onclick = () => {
  if (S.wins.length) show(S.wins, 'Daftar pemenang');
};
$('names').oninput = e => {
  S.names = e.target.value;
  save();
  status();
};

for (const k of ['remove', 'auto']) {
  $(k).checked = S[k];
  $(k).onchange = e => {
    S[k] = e.target.checked;
    save();
  };
}

$('add').onclick = () => {
  S.prizes.push({ n: 'Hadiah baru', q: 1 });
  save();
  prizes();
  status();
};

$('reset').onclick = () => {
  if (!confirmReset) {
    confirmReset = true;
    $('reset').textContent = 'Tekan lagi untuk mengulang';
    return setTimeout(() => {
      confirmReset = false;
      $('reset').textContent = 'Ulangi undian';
    }, 3000);
  }
  const l = people();
  S.wins.forEach(w => {
    if (w.removed !== false) l.push(w.name);
  });
  S.names = l.join('\n');
  S.wins = [];
  $('names').value = S.names;
  confirmReset = false;
  $('reset').textContent = 'Ulangi undian';
  save();
  prizes();
  status();
};

$('wipe').onclick = () => {
  const b = $('wipe');
  const idle = () => {
    confirmWipe = false;
    b.textContent = 'Hapus riwayat pemenang';
  };
  if (!confirmWipe) {
    confirmWipe = true;
    b.textContent = 'Tekan lagi untuk menghapus';
    return setTimeout(idle, 3000);
  }
  S.wins = [];
  idle();
  save();
  prizes();
  status();
};

$('names').value = S.names;
prizes();
status();
document.fonts && document.fonts.ready.then(draw);
