/* DompetKeluarga — router hash, gambar grafik Canvas 2D, dan semua
   interaksi (perencana, pelacak, target, tagihan). Tanpa pustaka,
   tanpa jaringan: semua data dari data.js + localStorage. */

'use strict';

const PAGES = ['dashboard', 'planner', 'tracker', 'goals', 'bills', 'tips'];
const PAGE_TITLES = {
  dashboard: 'Dasbor',
  planner: 'Perencana Anggaran',
  tracker: 'Pelacak Pengeluaran',
  goals: 'Target Tabungan',
  bills: 'Tagihan & Pengingat',
  tips: 'Tips & Sumber Data'
};

/* ---------- util ---------- */
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* ---------- router ---------- */
function currentPage() {
  const h = (window.location.hash || '#/dashboard').replace(/^#\/?/, '');
  return PAGES.includes(h) ? h : 'dashboard';
}

function route() {
  const page = currentPage();
  for (const p of PAGES) {
    const sec = $('page-' + p);
    if (sec) sec.hidden = (p !== page);
  }
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.page === page);
  });
  const title = $('page-title');
  if (title) title.textContent = PAGE_TITLES[page];
  render(page);
  window.scrollTo(0, 0);
}

/* ---------- canvas helpers ---------- */
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function drawDonut(canvas) {
  const spent = spendByCategory();
  const cats = state.categories.filter((c) => c.group !== 'save' && (spent[c.id] || 0) > 0);
  const total = cats.reduce((s, c) => s + (spent[c.id] || 0), 0);
  const { ctx, w, h } = setupCanvas(canvas);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 8, inner = r * 0.62;
  let a = -Math.PI / 2;
  ctx.clearRect(0, 0, w, h);
  for (const c of cats) {
    const frac = (spent[c.id] || 0) / total;
    const a2 = a + frac * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a2);
    ctx.closePath();
    ctx.fillStyle = c.color;
    ctx.fill();
    a = a2;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#faf5ec';
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total belanja', cx, cy - 6);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(fmtShort(total), cx, cy + 15);
}

function drawTrend(canvas) {
  const income = totalIncome();
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 8, padR = 8, padT = 18, padB = 26;
  const maxV = income * 1.05;
  const bw = (w - padL - padR) / state.trend.length;
  const barW = Math.min(26, bw * 0.32);
  state.trend.forEach((t, i) => {
    const x = padL + i * bw + bw / 2;
    const yTop = (v) => padT + (1 - v / maxV) * (h - padT - padB);
    const yBase = h - padB;
    ctx.fillStyle = '#c9c2b2';
    ctx.fillRect(x - barW - 3, yTop(income), barW, yBase - yTop(income));
    ctx.fillStyle = '#1e5631';
    ctx.fillRect(x + 3, yTop(t.spend), barW, yBase - yTop(t.spend));
    ctx.fillStyle = '#4b5563';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.month, x, h - 8);
    ctx.fillStyle = '#1f2937';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillText(fmtShort(t.spend), x, yTop(t.spend) - 4);
  });
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('■ Pemasukan', padL, 12);
  ctx.fillStyle = '#1e5631';
  ctx.fillText('■ Belanja', padL + 92, 12);
}

function drawGauge(canvas) {
  const groups = groupTotals();
  const income = totalIncome();
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const barH = 26, y = 8;
  const segs = [
    { label: 'Kebutuhan', value: groups.need, color: '#1e5631' },
    { label: 'Keinginan', value: groups.want, color: '#c47f17' },
    { label: 'Tabungan', value: groups.save, color: '#3b6ea5' }
  ];
  let x = 0;
  for (const s of segs) {
    const sw = (s.value / income) * w;
    ctx.fillStyle = s.color;
    ctx.fillRect(x, y, sw, barH);
    if (sw > 90) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.label + ' ' + pct(s.value, income).toFixed(1) + '%', x + sw / 2, y + 17);
    }
    x += sw;
  }
  /* penanda patokan 50/30/20 */
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 2;
  for (const mark of [0.5, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(mark * w, y - 4);
    ctx.lineTo(mark * w, y + barH + 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#4b5563';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Patokan 50%', 0.5 * w, y + barH + 18);
  ctx.fillText('Patokan 80%', 0.8 * w, y + barH + 18);
}

/* ---------- render per halaman ---------- */
function render(page) {
  if (page === 'dashboard') renderDashboard();
  else if (page === 'planner') renderPlanner();
  else if (page === 'tracker') renderTracker();
  else if (page === 'goals') renderGoals();
  else if (page === 'bills') renderBills();
  drawCharts(page);
}

function drawCharts(page) {
  requestAnimationFrame(() => {
    if (page === 'dashboard') {
      const d = $('donut'); if (d) drawDonut(d);
      const t = $('trend'); if (t) drawTrend(t);
    }
    if (page === 'planner') {
      const g = $('gauge'); if (g) drawGauge(g);
    }
  });
}

function renderDashboard() {
  const income = totalIncome();
  const spend = totalSpend();
  const saved = income - spend;
  $('sum-income').textContent = fmt(income);
  $('sum-spend').textContent = fmt(spend);
  $('sum-saved').textContent = fmt(saved);
  const spent = spendByCategory();
  const over = state.categories.filter((c) => c.group !== 'save' && (spent[c.id] || 0) > c.budget).length;
  $('sum-over').textContent = over + ' dari 7 kategori';
  $('save-note').textContent = saved >= 0
    ? 'Tabungan bulan ini ' + pct(saved, income).toFixed(1) + '% dari pemasukan.'
    : 'Belanja melebihi pemasukan bulan ini.';
  const list = $('cat-list');
  list.innerHTML = '';
  const rows = state.categories.filter((c) => c.group !== 'save')
    .map((c) => ({ c, spent: spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  for (const { c, spent: s } of rows) {
    const li = el('li', 'cat-row');
    const dot = el('span', 'dot');
    dot.style.background = c.color;
    li.appendChild(dot);
    li.appendChild(el('span', 'cat-name', c.name));
    li.appendChild(el('span', 'cat-amt', fmt(s)));
    const p = el('span', 'cat-pct', pct(s, spend).toFixed(1) + '%');
    li.appendChild(p);
    const bar = el('div', 'mini-bar');
    const fill = el('span');
    fill.style.width = Math.min(100, pct(s, spend) * 2.2) + '%';
    fill.style.background = c.color;
    bar.appendChild(fill);
    li.appendChild(bar);
    const vs = el('span', 'cat-vs', s > c.budget ? '▲ ' + fmt(s - c.budget) + ' di atas anggaran' : '▼ ' + fmt(c.budget - s) + ' di bawah anggaran');
    li.appendChild(vs);
    list.appendChild(li);
  }
  const due = state.bills.filter((b) => !b.paid);
  $('due-soon').textContent = due.length === 0
    ? 'Semua tagihan November sudah dibayar.'
    : due.length + ' tagihan belum dibayar: ' + due.map((b) => b.name + ' ' + fmt(b.amount)).join(', ') + '.';
  const g = state.goals[0];
  $('goal-snap').textContent = g.name + ': ' + fmt(g.saved) + ' dari ' + fmt(g.target) + ' (' + pct(g.saved, g.target).toFixed(0) + '%).';
}

function renderPlanner() {
  $('inc-a').value = state.incomes[0].amount;
  $('inc-b').value = state.incomes[1].amount;
  const body = $('plan-body');
  body.innerHTML = '';
  for (const c of state.categories) {
    const tr = document.createElement('tr');
    const tdName = el('td', null, c.name + (c.group === 'save' ? ' (tabungan)' : ''));
    const tdInput = document.createElement('td');
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.step = '1000';
    input.value = c.budget;
    input.setAttribute('aria-label', 'Anggaran ' + c.name);
    input.dataset.cat = c.id;
    input.addEventListener('input', () => {
      c.budget = Math.max(0, Number(input.value) || 0);
      saveState(state);
      updatePlannerTotals();
      drawGauge($('gauge'));
    });
    tdInput.appendChild(input);
    const tdShare = el('td', 'num', pct(c.budget, totalIncome()).toFixed(1) + '%');
    tdShare.id = 'share-' + c.id;
    tr.appendChild(tdName);
    tr.appendChild(tdInput);
    tr.appendChild(tdShare);
    body.appendChild(tr);
  }
  updatePlannerTotals();
}

function updatePlannerTotals() {
  const income = totalIncome();
  const plan = totalBudget();
  $('plan-income').textContent = fmt(income);
  $('plan-total').textContent = fmt(plan);
  $('plan-rest').textContent = fmt(income - plan);
  $('plan-rest').classList.toggle('neg', income - plan < 0);
  const groups = groupTotals();
  $('g-need').textContent = fmt(groups.need) + ' (' + pct(groups.need, income).toFixed(1) + '%)';
  $('g-want').textContent = fmt(groups.want) + ' (' + pct(groups.want, income).toFixed(1) + '%)';
  $('g-save').textContent = fmt(groups.save) + ' (' + pct(groups.save, income).toFixed(1) + '%)';
  $('gauge-note').textContent = groups.need / income > 0.6
    ? 'Kebutuhan ' + pct(groups.need, income).toFixed(0) + '% — jauh di atas patokan 50%. Wajar untuk rumah tangga berpenghasilan UMP ganda; yang penting tabungan tetap jalan, walau kecil.'
    : 'Pembagian anggaran sudah mendekati patokan 50/30/20.';
  for (const c of state.categories) {
    const cell = $('share-' + c.id);
    if (cell) cell.textContent = pct(c.budget, income).toFixed(1) + '%';
  }
}

let trackerFilter = 'all';
let editingExpense = -1;

function renderTracker() {
  const sel = $('filter-cat');
  if (sel.options.length <= 1) {
    for (const c of state.categories) {
      if (c.group === 'save') continue;
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.name;
      sel.appendChild(o);
    }
  }
  sel.value = trackerFilter;
  const spent = spendByCategory();
  const rows = state.expenses
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => trackerFilter === 'all' || e.cat === trackerFilter)
    .sort((a, b) => (a.e.date < b.e.date ? 1 : -1));
  const list = $('exp-list');
  list.innerHTML = '';
  let shownTotal = 0;
  for (const { e, i } of rows) {
    shownTotal += e.amount;
    const li = el('li', 'exp-row');
    li.appendChild(el('span', 'exp-date', fmtDate(e.date)));
    const cat = state.categories.find((c) => c.id === e.cat);
    li.appendChild(el('span', 'exp-cat', cat ? cat.name : e.cat));
    li.appendChild(el('span', 'exp-note', e.note));
    li.appendChild(el('span', 'exp-amt', fmt(e.amount)));
    const editBtn = el('button', 'btn small', 'Ubah');
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => {
      editingExpense = i;
      $('exp-date').value = e.date;
      $('exp-cat').value = e.cat;
      $('exp-amount').value = e.amount;
      $('exp-note').value = e.note;
      $('exp-submit').textContent = 'Simpan perubahan';
      $('exp-cancel').hidden = false;
      $('exp-date').focus();
    });
    const delBtn = el('button', 'btn small danger', 'Hapus');
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => {
      state.expenses.splice(i, 1);
      saveState(state);
      renderTracker();
      renderDashboard();
    });
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    list.appendChild(li);
  }
  $('exp-count').textContent = rows.length + ' pengeluaran · ' + fmt(shownTotal);
  $('exp-total').textContent = 'Total November: ' + fmt(totalSpend());
  const catSel = $('exp-cat');
  if (catSel.options.length === 0) {
    for (const c of state.categories) {
      if (c.group === 'save') continue;
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = c.name;
      catSel.appendChild(o);
    }
  }
}

function renderGoals() {
  const wrap = $('goal-list');
  wrap.innerHTML = '';
  for (const g of state.goals) {
    const card = el('div', 'goal-card');
    const head = el('div', 'goal-head');
    head.appendChild(el('h3', null, g.name));
    head.appendChild(el('span', 'goal-pct', pct(g.saved, g.target).toFixed(0) + '%'));
    card.appendChild(head);
    card.appendChild(el('p', 'goal-note', g.note));
    const bar = el('div', 'progress');
    const fill = el('span');
    fill.style.width = Math.min(100, pct(g.saved, g.target)) + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    card.appendChild(el('p', 'goal-amt', fmt(g.saved) + ' dari ' + fmt(g.target) + ' · kurang ' + fmt(Math.max(0, g.target - g.saved))));
    const form = document.createElement('form');
    form.className = 'add-save';
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '1000';
    input.step = '1000';
    input.placeholder = 'Tambah tabungan (Rp)';
    input.setAttribute('aria-label', 'Tambah tabungan untuk ' + g.name);
    input.required = true;
    const btn = document.createElement('button');
    btn.type = 'submit';
    btn.className = 'btn';
    btn.textContent = 'Tambah';
    form.appendChild(input);
    form.appendChild(btn);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const v = Number(input.value);
      if (v > 0) {
        g.saved += v;
        saveState(state);
        renderGoals();
      }
    });
    card.appendChild(form);
    wrap.appendChild(card);
  }
  const total = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  $('goal-total').textContent = 'Total terkumpul ' + fmt(total) + ' dari ' + fmt(target) + ' (' + pct(total, target).toFixed(0) + '%).';
}

function renderBills() {
  const wrap = $('bill-list');
  wrap.innerHTML = '';
  let paidCount = 0, paidSum = 0, dueSum = 0;
  const sorted = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1));
  for (const b of sorted) {
    const li = el('li', 'bill-row' + (b.paid ? ' paid' : ''));
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = b.paid;
    cb.setAttribute('aria-label', 'Tandai ' + b.name + ' sudah dibayar');
    cb.addEventListener('change', () => {
      b.paid = cb.checked;
      saveState(state);
      renderBills();
      renderDashboard();
    });
    li.appendChild(cb);
    li.appendChild(el('span', 'bill-name', b.name));
    li.appendChild(el('span', 'bill-due', 'Jatuh tempo ' + fmtDate(b.due)));
    li.appendChild(el('span', 'bill-amt', fmt(b.amount)));
    li.appendChild(el('span', 'bill-state', b.paid ? 'Lunas' : 'Belum dibayar'));
    wrap.appendChild(li);
    if (b.paid) { paidCount++; paidSum += b.amount; } else dueSum += b.amount;
  }
  $('bill-summary').textContent = paidCount + ' dari ' + state.bills.length + ' tagihan lunas (' + fmt(paidSum) + ') · ' + fmt(dueSum) + ' masih menunggu dibayar.';
}

/* ---------- wiring ---------- */
function init() {
  $('year').textContent = new Date().getFullYear();
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => drawCharts(currentPage()));

  $('inc-a').addEventListener('input', (ev) => {
    state.incomes[0].amount = Math.max(0, Number(ev.target.value) || 0);
    saveState(state);
    updatePlannerTotals();
    drawGauge($('gauge'));
  });
  $('inc-b').addEventListener('input', (ev) => {
    state.incomes[1].amount = Math.max(0, Number(ev.target.value) || 0);
    saveState(state);
    updatePlannerTotals();
    drawGauge($('gauge'));
  });
  $('plan-reset').addEventListener('click', () => {
    const fresh = freshState();
    state.incomes = fresh.incomes;
    state.categories = fresh.categories;
    saveState(state);
    renderPlanner();
    drawGauge($('gauge'));
  });

  $('filter-cat').addEventListener('change', (ev) => {
    trackerFilter = ev.target.value;
    renderTracker();
  });
  $('exp-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const rec = {
      date: $('exp-date').value,
      cat: $('exp-cat').value,
      amount: Math.max(0, Number($('exp-amount').value) || 0),
      note: $('exp-note').value.trim() || 'Pengeluaran'
    };
    if (!rec.date || rec.amount <= 0) return;
    if (editingExpense >= 0) {
      state.expenses[editingExpense] = rec;
      editingExpense = -1;
      $('exp-submit').textContent = 'Tambah pengeluaran';
      $('exp-cancel').hidden = true;
    } else {
      state.expenses.push(rec);
    }
    saveState(state);
    ev.target.reset();
    $('exp-date').value = '2026-11-28';
    renderTracker();
  });
  $('exp-cancel').addEventListener('click', () => {
    editingExpense = -1;
    $('exp-form').reset();
    $('exp-date').value = '2026-11-28';
    $('exp-submit').textContent = 'Tambah pengeluaran';
    $('exp-cancel').hidden = true;
  });

  $('goal-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('goal-name').value.trim();
    const target = Number($('goal-target').value);
    const saved = Number($('goal-saved').value) || 0;
    if (!name || target <= 0) return;
    state.goals.push({
      id: 'g' + Date.now(),
      name,
      target,
      saved: Math.min(saved, target),
      note: 'Target baru — ditambahkan ' + fmtDate('2026-11-28')
    });
    saveState(state);
    ev.target.reset();
    renderGoals();
  });

  $('reset-data').addEventListener('click', () => {
    const fresh = freshState();
    state.incomes = fresh.incomes;
    state.categories = fresh.categories;
    state.expenses = fresh.expenses;
    state.goals = fresh.goals;
    state.bills = fresh.bills;
    saveState(state);
    route();
  });

  route();
}

document.addEventListener('DOMContentLoaded', init);
