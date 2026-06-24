/* ===== РАХАТ — MAIN APP ===== */
let DATA = null;

async function loadData() {
  const res = await fetch('data/kpi_data.json');
  DATA = await res.json();
}

// ===== NAVIGATION =====
function navigate(pageId) {
  document.querySelectorAll('.nav-item').forEach(el =>
    el.classList.toggle('active', el.dataset.page === pageId));
  document.querySelectorAll('.page').forEach(el =>
    el.classList.toggle('active', el.id === pageId));
  const titles = {
    'page-overview':  'Обзор сети',
    'page-clinics':   'Клиники',
    'page-funnel':    'Воронка конверсии',
    'page-services':  'Услуги и цены',
    'page-org':       'Оргструктура',
    'page-roadmap':   'Дорожная карта',
    'page-alerts':    'Сигналы тревоги',
  };
  document.querySelector('.topbar-title').textContent = titles[pageId] || '';
}

// ===== HELPERS =====
function pill(val, good, ok, unit = '') {
  const d = typeof val === 'number' ? val.toLocaleString('ru-RU') + unit : val + unit;
  if (val >= good) return `<span class="pill pill-green">${d}</span>`;
  if (val >= ok)   return `<span class="pill pill-orange">${d}</span>`;
  return `<span class="pill pill-red">${d}</span>`;
}
function pillInv(val, bad, warn, unit = '') {
  const d = val.toLocaleString('ru-RU') + unit;
  if (val <= bad)  return `<span class="pill pill-green">${d}</span>`;
  if (val <= warn) return `<span class="pill pill-orange">${d}</span>`;
  return `<span class="pill pill-red">${d}</span>`;
}
function bar(pct, color = '#3B82F6') {
  const c = Math.min(pct, 100);
  return `<div class="progress-wrap">
    <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${c}%;background:${color}"></div></div>
    <span class="progress-pct">${Math.round(pct)}%</span>
  </div>`;
}

// ===== CHARTS registry =====
const CH = {};
function kill(id) { if (CH[id]) { CH[id].destroy(); delete CH[id]; } }

// ===== OVERVIEW =====
function buildOverview() {
  const m = DATA.kpi_monthly;
  const last = m.primary_patients.length - 1;
  const kpis = [
    { label: 'Первичных пациентов/мес.', value: Math.round(m.primary_patients[last]), unit: '', delta: '↑ +18% за год', color: 'blue',   target: 'Цель 12 мес: +40%' },
    { label: 'Конверсия звонок → запись', value: m.call_conversion[last].toFixed(1),  unit: '%', delta: '↑ +10%',       color: 'green',  target: 'Цель: 70%' },
    { label: 'No-show rate',              value: m.noshow_rate[last].toFixed(1),       unit: '%', delta: '↓ −25%',       color: 'orange', target: 'Цель: ≤ 10%' },
    { label: 'Загрузка кресел',           value: m.chair_load[last].toFixed(1),        unit: '%', delta: '↑ +14%',       color: 'purple', target: 'Цель: ≥ 85%' },
    { label: 'Средний чек',               value: Math.round(m.avg_check[last]).toLocaleString('ru-RU'), unit: ' ₸', delta: '↑ +12%', color: 'blue', target: 'Цель 12 мес: +15%' },
    { label: 'Выручка на кресло/день',    value: Math.round(m.revenue_per_chair[last]).toLocaleString('ru-RU'), unit: ' ₸', delta: '↑ +15%', color: 'green', target: 'Цель 18 мес: +35%' },
    { label: 'NPS сети',                  value: Math.round(m.nps[last]),              unit: '', delta: '↑ +20%',        color: 'purple', target: 'Цель: +25 п.' },
    { label: 'Рейтинг (карты)',           value: m.rating[last].toFixed(1),            unit: ' ★', delta: '↑ +3%',      color: 'orange', target: 'Цель 12 мес: 4.8' },
  ];
  document.getElementById('kpi-cards').innerHTML = kpis.map(k => `
    <div class="kpi-card ${k.color}">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value">${k.value}${k.unit}</div>
      <span class="kpi-delta up">${k.delta}</span>
      <div class="kpi-target">${k.target}</div>
    </div>`).join('');

  // Revenue chart
  kill('revenueChart');
  CH['revenueChart'] = new Chart(document.getElementById('revenueChart').getContext('2d'), {
    type: 'bar',
    data: {
      labels: m.labels,
      datasets: [
        { label: 'Выручка на кресло (₸)', data: m.revenue_per_chair, backgroundColor: 'rgba(59,130,246,.7)', borderRadius: 4, yAxisID: 'y' },
        { label: 'Средний чек (₸)', data: m.avg_check, type: 'line', borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,.1)', pointRadius: 3, tension: .4, yAxisID: 'y2', fill: true }
      ]
    },
    options: { responsive: true, interaction: { mode: 'index' },
      plugins: { legend: { position: 'top', labels: { font: { size: 11 } } } },
      scales: {
        y:  { position: 'left',  grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } },
        y2: { position: 'right', grid: { drawOnChartArea: false }, ticks: { font: { size: 11 } } },
        x:  { grid: { display: false }, ticks: { font: { size: 11 } } }
      }
    }
  });

  // Patients chart
  kill('patientsChart');
  CH['patientsChart'] = new Chart(document.getElementById('patientsChart').getContext('2d'), {
    type: 'line',
    data: {
      labels: m.labels,
      datasets: [
        { label: 'Первичных пациентов', data: m.primary_patients, borderColor: '#3B82F6', backgroundColor: 'rgba(59,130,246,.08)', pointRadius: 4, tension: .4, fill: true },
        { label: 'Загрузка кресел (%)', data: m.chair_load, borderColor: '#8B5CF6', pointRadius: 3, tension: .4, borderDash: [4,2], yAxisID: 'y2' }
      ]
    },
    options: { responsive: true, interaction: { mode: 'index' },
      plugins: { legend: { position: 'top', labels: { font: { size: 11 } } } },
      scales: {
        y:  { grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } },
        y2: { position: 'right', grid: { drawOnChartArea: false }, min: 40, max: 100, ticks: { font: { size: 11 } } },
        x:  { grid: { display: false }, ticks: { font: { size: 11 } } }
      }
    }
  });

  // Radar
  kill('radarChart');
  const cl = DATA.clinics;
  const avg = k => cl.reduce((s,c) => s + c[k], 0) / cl.length;
  CH['radarChart'] = new Chart(document.getElementById('radarChart').getContext('2d'), {
    type: 'radar',
    data: {
      labels: ['Конверсия\nзвонок', 'Загрузка\nкресел', 'NPS', 'Рейтинг\n×20', 'Посещ.\n(100-noshow)'],
      datasets: [
        { label: 'Факт (среднее)', data: [avg('call_conversion'), avg('chair_load'), avg('nps'), avg('rating')*20, 100-avg('noshow_rate')], borderColor: '#3B82F6', backgroundColor: 'rgba(59,130,246,.15)', pointBackgroundColor: '#3B82F6' },
        { label: 'Цель (12 мес.)', data: [70, 80, 60, 96, 88], borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,.1)', borderDash: [4,2], pointBackgroundColor: '#10B981' }
      ]
    },
    options: { responsive: true, plugins: { legend: { position: 'top', labels: { font: { size: 11 } } } }, scales: { r: { min: 0, max: 100, ticks: { font: { size: 10 }, stepSize: 20 } } } }
  });
}

// ===== CLINICS =====
function buildClinics() {
  const cl = DATA.clinics;
  const cityColor = { 'Алматы': '#3B82F6', 'Астана': '#10B981', 'Атырау': '#F59E0B' };

  // Cards
  document.getElementById('clinic-cards').innerHTML = cl.map(c => `
    <div class="clinic-card">
      <div class="clinic-card-top" style="border-left:4px solid ${cityColor[c.city]||'#ccc'}">
        <div>
          <div class="clinic-card-name">${c.name}</div>
          <div class="clinic-card-addr">${c.address}</div>
          <div class="clinic-card-city">${c.city}</div>
        </div>
        <div class="clinic-card-chairs">${c.chairs}<span>кресел</span></div>
      </div>
      <div class="clinic-card-phone">${c.phone}</div>
      <div class="clinic-card-stats">
        <div><span class="cs-label">Загрузка</span><span class="cs-val">${c.chair_load}%</span></div>
        <div><span class="cs-label">NPS</span><span class="cs-val">${c.nps}</span></div>
        <div><span class="cs-label">Рейтинг</span><span class="cs-val">${c.rating} ★</span></div>
        <div><span class="cs-label">No-show</span><span class="cs-val">${c.noshow_rate}%</span></div>
      </div>
    </div>`).join('');

  // Table
  document.getElementById('clinics-tbody').innerHTML = cl.map(c => `
    <tr>
      <td><span class="clinic-name">${c.name}</span></td>
      <td><span class="pill pill-blue">${c.city}</span></td>
      <td><strong>${c.chairs}</strong></td>
      <td>${c.primary_patients}</td>
      <td>${pill(c.call_conversion, 65, 55, '%')}</td>
      <td>${pillInv(c.noshow_rate, 12, 18, '%')}</td>
      <td>${bar(c.chair_load, c.chair_load>=75?'#10B981':c.chair_load>=65?'#F59E0B':'#EF4444')}</td>
      <td>${c.avg_check.toLocaleString('ru-RU')} ₸</td>
      <td>${c.revenue_per_chair.toLocaleString('ru-RU')} ₸</td>
      <td>${pill(c.nps, 55, 40)}</td>
      <td>${pill(c.rating, 4.7, 4.5, ' ★')}</td>
    </tr>`).join('');

  // Bar chart
  kill('clinicsBarChart');
  CH['clinicsBarChart'] = new Chart(document.getElementById('clinicsBarChart').getContext('2d'), {
    type: 'bar',
    data: {
      labels: cl.map(c => c.name),
      datasets: [{
        label: 'Выручка на кресло/день (₸)',
        data: cl.map(c => c.revenue_per_chair),
        backgroundColor: cl.map(c => c.revenue_per_chair > 120000 ? 'rgba(16,185,129,.75)' : c.revenue_per_chair > 80000 ? 'rgba(59,130,246,.75)' : 'rgba(239,68,68,.75)'),
        borderRadius: 4,
      }]
    },
    options: { responsive: true, indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } },
        y: { grid: { display: false }, ticks: { font: { size: 11 } } }
      }
    }
  });
}

// ===== FUNNEL =====
function buildFunnel() {
  const f = DATA.funnel;
  const max = f.current[0];
  document.getElementById('funnel-stages').innerHTML = f.stages.map((s, i) => {
    const cur = f.current[i], tgt = f.target[i];
    const conv = i === 0 ? '100%' : Math.round(cur / f.current[i-1] * 100) + '%';
    const cc = parseInt(conv) >= 70 ? '#10B981' : parseInt(conv) >= 50 ? '#F59E0B' : '#EF4444';
    return `<div class="funnel-stage">
      <div class="funnel-stage-name">${s}</div>
      <div class="funnel-stage-bar-wrap">
        <div class="funnel-stage-bar target" style="width:${Math.round(tgt/max*100)}%"></div>
        <div class="funnel-stage-bar current" style="width:${Math.round(cur/max*100)}%"></div>
      </div>
      <div class="funnel-num">${cur.toLocaleString('ru-RU')}</div>
      <div class="funnel-target-num">${tgt.toLocaleString('ru-RU')}</div>
      <div class="funnel-conv" style="color:${cc}">${conv}</div>
    </div>`;
  }).join('');

  kill('funnelChart');
  CH['funnelChart'] = new Chart(document.getElementById('funnelChart').getContext('2d'), {
    type: 'bar',
    data: {
      labels: f.stages,
      datasets: [
        { label: 'Факт',  data: f.current, backgroundColor: 'rgba(59,130,246,.7)',  borderRadius: 4 },
        { label: 'Цель',  data: f.target,  backgroundColor: 'rgba(16,185,129,.4)',  borderRadius: 4 }
      ]
    },
    options: { responsive: true,
      plugins: { legend: { position: 'top' } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 30 } },
        y: { grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } }
      }
    }
  });
}

// ===== SERVICES =====
function buildServices() {
  const svcs = DATA.services;
  const cats = [...new Set(svcs.map(s => s.category))];
  const marginMap = { 'Имплантация': 85, 'Ортодонтия': 78, 'Ортопедия': 72, 'Гигиена': 65, 'Лечение': 55, 'Детская': 50, 'Диагностика': 30 };

  document.getElementById('services-grid').innerHTML = cats.map(cat => `
    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><h2>${cat}</h2></div>
      <div class="card-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>Услуга</th><th>Цена</th></tr></thead>
          <tbody>
            ${svcs.filter(s => s.category === cat).map(s => `
              <tr>
                <td>${s.name}</td>
                <td><strong>${s.price_label}</strong></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`).join('');

  kill('servicesChart');
  CH['servicesChart'] = new Chart(document.getElementById('servicesChart').getContext('2d'), {
    type: 'bar',
    data: {
      labels: Object.keys(marginMap),
      datasets: [{
        label: 'Маржинальность направления (%)',
        data: Object.values(marginMap),
        backgroundColor: Object.values(marginMap).map(v => v >= 75 ? 'rgba(16,185,129,.75)' : v >= 55 ? 'rgba(59,130,246,.75)' : 'rgba(249,115,22,.75)'),
        borderRadius: 4,
      }]
    },
    options: { responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { max: 100, grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } },
        x: { grid: { display: false }, ticks: { font: { size: 11 } } }
      }
    }
  });
}

// ===== ROADMAP =====
function buildRoadmap() {
  const lbl = { done: 'Выполнено', in_progress: 'В работе', todo: 'Запланировано' };
  const cls = { done: 'status-done', in_progress: 'status-in_progress', todo: 'status-todo' };
  const ico = { done: '✓', in_progress: '●', todo: '○' };
  document.getElementById('roadmap-content').innerHTML = DATA.roadmap.phases.map(ph => `
    <div class="phase-block">
      <div class="phase-header">
        <div class="phase-dot" style="background:${ph.color}"></div>
        <div class="phase-title">${ph.name}</div>
        <div class="phase-months">Месяцы ${ph.months}</div>
      </div>
      <div class="phase-tasks">
        ${ph.tasks.map(t => `
          <div class="task-row">
            <div class="task-name">${t.task}</div>
            <div class="task-owner">${t.owner}</div>
            <div class="task-month">Мес. ${t.month}</div>
            <span class="task-status ${cls[t.status]}">${ico[t.status]} ${lbl[t.status]}</span>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

// ===== ALERTS =====
function buildAlerts() {
  const alerts = [];
  DATA.clinics.forEach(c => {
    if (c.call_conversion < 55)  alerts.push({ type:'bad',  icon:'🚨', title:`${c.name}: конверсия ${c.call_conversion}% — ниже порога 55%`,   note:'Проверить скрипты, прослушать звонки.' });
    else if (c.call_conversion < 65) alerts.push({ type:'warn', icon:'⚠️', title:`${c.name}: конверсия ${c.call_conversion}% — ниже цели 70%`, note:'Усилить обучение администраторов.' });
    if (c.noshow_rate > 18)      alerts.push({ type:'bad',  icon:'🚨', title:`${c.name}: no-show ${c.noshow_rate}% — критично`,                 note:'Ввести SMS + WhatsApp напоминания.' });
    else if (c.noshow_rate > 14) alerts.push({ type:'warn', icon:'⚠️', title:`${c.name}: no-show ${c.noshow_rate}% — выше нормы`,               note:'Цель ≤ 12%.' });
    if (c.chair_load < 65)       alerts.push({ type:'warn', icon:'⚠️', title:`${c.name}: загрузка кресел ${c.chair_load}%`,                     note:'Реактивировать спящую базу + расширить расписание.' });
    if (c.rating < 4.5)          alerts.push({ type:'warn', icon:'⭐', title:`${c.name}: рейтинг ${c.rating} ★`,                                note:'Активнее собирать отзывы после каждого визита.' });
    if (c.nps >= 60)             alerts.push({ type:'ok',   icon:'✅', title:`${c.name}: NPS ${c.nps} — отлично`,                               note:'Стимулировать реферальную программу.' });
  });
  if (!alerts.length) alerts.push({ type:'ok', icon:'✅', title:'Все показатели в норме', note:'Нет активных сигналов тревоги.' });

  document.getElementById('alerts-list').innerHTML = alerts.map(a => `
    <div class="alert-item ${a.type}">
      <span class="alert-icon">${a.icon}</span>
      <div class="alert-text"><strong>${a.title}</strong><small>${a.note}</small></div>
    </div>`).join('');

  const bad = alerts.filter(a => a.type !== 'ok').length;
  const badge = document.getElementById('alert-badge');
  if (badge) badge.textContent = bad || '✓';
}

// ===== INIT =====
async function init() {
  await loadData();
  buildOverview();
  buildClinics();
  buildFunnel();
  buildServices();
  buildRoadmap();
  buildAlerts();
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-item').forEach(el =>
    el.addEventListener('click', () => navigate(el.dataset.page)));
  document.getElementById('topbar-date').textContent =
    new Date().toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' });
  navigate('page-overview');
  init();
});
