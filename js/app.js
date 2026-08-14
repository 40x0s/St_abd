/* ============================================================
   CyberSyllabus — app engine
   ============================================================ */
(function () {
'use strict';

const $ = (sel, el) => (el || document).querySelector(sel);
const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

const LS = {
  get(k, d) { try { const v = localStorage.getItem('st_abd_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('st_abd_' + k, JSON.stringify(v)); } catch (e) {} }
};

const state = {
  lang: LS.get('lang', 'both'),
  theme: LS.get('theme', 'dark'),
  done: LS.get('done', {}),          // lessonId -> true
  quizScores: LS.get('quizScores', {}),
  finalScore: LS.get('finalScore', null),
  route: { type: 'home' },
  searchQ: ''
};

const allLessons = [];
const modById = {};
window.MODULES.forEach(mod => {
  modById[mod.id] = mod;
  mod.lessons.forEach(l => {
    l.mod = mod;
    allLessons.push(l);
  });
});

/* ---------------- helpers ---------------- */
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function pick(obj, lang) { if (!obj) return ''; return obj[lang] ?? obj.ar ?? ''; }
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function setLang(lang) {
  state.lang = lang; LS.set('lang', lang);
  document.documentElement.setAttribute('data-lang', lang);
  $$('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
}
function setTheme(theme) {
  state.theme = theme; LS.set('theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  $('#theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}
function navigate() { render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

function modProgress(mod) {
  const total = mod.lessons.length;
  const doneCount = mod.lessons.filter(l => state.done[l.id]).length;
  return { doneCount, total, pct: total ? Math.round(doneCount / total * 100) : 0 };
}
function totalProgress() {
  const total = allLessons.length;
  const doneCount = allLessons.filter(l => state.done[l.id]).length;
  return { doneCount, total, pct: total ? Math.round(doneCount / total * 100) : 0 };
}

/* ---------------- sidebar ---------------- */
function buildNav() {
  const nav = $('#nav');
  nav.innerHTML = '';
  // home
  const home = document.createElement('div');
  home.className = 'nav-section';
  const hb = document.createElement('button');
  hb.className = 'nav-mod-head';
  hb.innerHTML = '<span class="nm-icon">🏠</span><span>لوحة المذاكرة</span>';
  hb.onclick = () => { state.route = { type: 'home' }; navigate(); closeSidebar(); };
  home.appendChild(hb);
  nav.appendChild(home);

  window.MODULES.forEach(mod => {
    const sec = document.createElement('div');
    sec.className = 'nav-section';
    const head = document.createElement('button');
    head.className = 'nav-mod-head';
    const { pct } = modProgress(mod);
    head.innerHTML = `<span class="nm-icon">${mod.icon}</span><span>${esc(pick(mod.title))}</span>
      <span class="nm-badge">${pct}%</span><span class="nm-arrow">▶</span>`;
    head.onclick = () => {
      const open = sec.dataset.open === '1';
      sec.dataset.open = open ? '0' : '1';
      head.classList.toggle('open', !open);
      $('.nav-lessons', sec).classList.toggle('open', !open);
    };
    sec.appendChild(head);

    const list = document.createElement('div');
    list.className = 'nav-lessons';
    mod.lessons.forEach((l, i) => {
      const item = document.createElement('div');
      item.className = 'nav-item' + (state.done[l.id] ? ' done' : '');
      item.innerHTML = `<span>${i + 1}. ${esc(pick(l.title))}</span><span class="ni-check">✓</span>`;
      item.onclick = () => { state.route = { type: 'lesson', mod: mod.id, n: i }; navigate(); closeSidebar(); };
      list.appendChild(item);
    });
    const expItem = document.createElement('div');
    expItem.className = 'nav-item quiz-item';
    expItem.innerHTML = `<span>🎯 أسئلة متوقعة 99.9%</span>`;
    expItem.onclick = () => { state.route = { type: 'expected', mod: mod.id }; navigate(); closeSidebar(); };
    list.appendChild(expItem);
    const quizItem = document.createElement('div');
    quizItem.className = 'nav-item quiz-item';
    const sc = state.quizScores[mod.id];
    quizItem.innerHTML = `<span>📝 اختبار الوحدة${sc ? ' — ' + sc.pct + '%' : ''}</span>`;
    quizItem.onclick = () => { state.route = { type: 'quiz', mod: mod.id }; navigate(); closeSidebar(); };
    list.appendChild(quizItem);
    sec.appendChild(list);
    nav.appendChild(sec);
  });

  const fp = totalProgress();
  $('#prog-text').textContent = fp.pct + '% مكتمل';
  $('#prog-count').textContent = fp.doneCount + '/' + (fp.total + 5);
  $('#prog-fill').style.width = fp.pct + '%';
}

function openSidebar() { $('#sidebar').classList.add('open'); $('#sidebar-overlay').classList.add('show'); }
function closeSidebar() { $('#sidebar').classList.remove('open'); $('#sidebar-overlay').classList.remove('show'); }

/* ---------------- search ---------------- */
function initSearch() {
  const input = $('#search-input');
  const results = $('#search-results');
  const haystack = allLessons.map(l => {
    let hay = pick(l.title, 'ar') + ' ' + pick(l.title, 'en') + ' ';
    l.blocks.forEach(b => {
      const parts = [b.ar, b.en, b.text];
      (b.items || []).forEach(i => { parts.push(i.ar); parts.push(i.en); });
      (b.cards || []).forEach(c => { parts.push(c.t && c.t.ar); parts.push(c.t && c.t.en); parts.push(c.d && c.d.ar); parts.push(c.d && c.d.en); });
      (b.steps || []).forEach(s => { parts.push(s.t && s.t.ar); parts.push(s.t && s.t.en); parts.push(s.d && s.d.ar); parts.push(s.d && s.d.en); });
      (b.cols || []).forEach(c => (c.items || []).forEach(i => { parts.push(i.ar); parts.push(i.en); }));
      if (b.rows) b.rows.forEach(r => r.forEach(c => { parts.push(c.ar); parts.push(c.en); }));
      hay += parts.join(' ') + ' ';
    });
    return { l, hay: hay.toLowerCase() };
  });
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.classList.remove('open'); return; }
    const hits = haystack.filter(h => h.hay.includes(q)).slice(0, 12);
    results.innerHTML = hits.length ? '' : '<div class="search-result">لا نتائج 😕</div>';
    hits.forEach(h => {
      const div = document.createElement('div');
      div.className = 'search-result';
      div.innerHTML = `<span class="sr-mod">${h.l.mod.icon} ${esc(pick(h.l.mod.title))}</span><br>${esc(pick(h.l.title))}`;
      div.onclick = () => {
        const idx = h.l.mod.lessons.indexOf(h.l);
        state.route = { type: 'lesson', mod: h.l.mod.id, n: idx };
        input.value = ''; results.classList.remove('open');
        navigate();
      };
      results.appendChild(div);
    });
    results.classList.add('open');
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.sidebar-search')) results.classList.remove('open');
  });
}

/* ---------------- block renderer ---------------- */
function renderBlock(b) {
  switch (b.type) {
    case 'h': return `<div class="block-h">${b.ar}</div>${b.en ? `<div class="en-text"><span class="en-label">English</span>${esc(b.en)}</div>` : ''}`;
    case 'p': return `<div class="block block-p">${b.ar}</div>${b.en ? `<div class="en-text"><span class="en-label">English</span>${esc(b.en)}</div>` : ''}`;
    case 'ul': return `<div class="block"><ul class="clean">${(b.items || []).map(i =>
      `<li>${i.ar}${i.en ? `<span class="t-en">${esc(i.en)}</span>` : ''}</li>`).join('')}</ul></div>`;
    case 'cards': return `<div class="block"><div class="cards-grid">${(b.cards || []).map(c =>
      `<div class="card-mini"><div class="cm-t">${c.t?.ar ?? ''}</div><div class="cm-d">${c.d?.ar ?? ''}</div>${(c.t?.en || c.d?.en) ? `<div class="cm-en">${esc(c.t?.en ?? '')} — ${esc(c.d?.en ?? '')}</div>` : ''}</div>`).join('')}</div></div>`;
    case 'cols': return `<div class="block"><div class="cols">${(b.cols || []).map(c =>
      `<div class="col ${c.cls || ''}"><div class="col-head">${c.title?.ar ?? ''}</div><ul>${(c.items || []).map(i =>
        `<li>${i.ar}${i.en ? `<span class="t-en">${esc(i.en)}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div></div>`;
    case 'table': {
      const head = b.head;
      return `<div class="block"><div class="tbl-wrap"><table class="tbl"><thead><tr>${(head.ar || []).map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${(b.rows || []).map(r =>
        `<tr>${r.map(c => `<td>${c.ar ?? ''}${c.en ? `<span class="t-en">${esc(c.en)}</span>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    }
    case 'flow': return `<div class="block"><div class="flow">${(b.steps || []).map((s, i) =>
      `<div class="flow-step"><div class="flow-num">${i + 1}</div><div class="flow-body"><div class="fb-t">${s.t?.ar ?? ''}</div><div class="fb-d">${s.d?.ar ?? ''}</div>${(s.t?.en || s.d?.en) ? `<div class="fb-en">${esc(s.t?.en ?? '')} — ${esc(s.d?.en ?? '')}</div>` : ''}</div></div>`).join('')}</div></div>`;
    case 'code': return `<div class="block"><div class="codebox"><div class="code-head"><span>${esc(b.title || 'Code')}</span><span>ASM / CLI</span></div><pre>${esc(b.text)}</pre>${b.ar ? `<div class="code-ar">${b.ar}</div>` : ''}</div></div>`;
    case 'quote': return `<div class="block quote">“${b.ar}”${b.en ? `<div class="q-en">“${esc(b.en)}”</div>` : ''}</div>`;
    case 'note': {
      const map = { important: ['🔥 مهم جداً للاختبار', 'IMPORTANT'], note: ['📌 ملاحظة', 'NOTE'], warn: ['⚠️ تنبيه', 'WARNING'], confusing: ['🧩 شرح مبسّط (لما كان غامضاً)', 'SIMPLIFIED'], tip: ['💡 نصيحة حفظ', 'TIP'] };
      const [arH, enH] = map[b.kind] || map.note;
      return `<div class="note note-${b.kind}"><div class="note-head">${arH}<span class="t-en" style="font-weight:400">${enH}</span></div>${b.ar}${b.en ? `<div class="note-en">${esc(b.en)}</div>` : ''}</div>`;
    }
    default: return '';
  }
}

function renderLessonHead(l) {
  const idx = l.mod.lessons.indexOf(l);
  return `<div class="lesson-head">
    <div class="lesson-kicker">
      <span class="lk-mod">${l.mod.icon} ${esc(pick(l.mod.title))}</span>
      <span class="lk-slide">الشريحة ${idx + 1} / ${l.mod.lessons.length} · Slide ${idx + 1}/${l.mod.lessons.length}</span>
      ${state.done[l.id] ? '<span class="chip c-green">✓ مذاكرة مكتملة</span>' : ''}
    </div>
    <h1 class="lesson-title">${esc(pick(l.title))}</h1>
  </div>`;
}

/* ---------------- views ---------------- */
function viewHome() {
  const fp = totalProgress();
  const cards = window.MODULES.map(mod => {
    const p = modProgress(mod);
    const sc = state.quizScores[mod.id];
    return `<div class="mod-card" data-mod="${mod.id}">
      <div class="mc-progress"><i style="height:${p.pct}%"></i></div>
      <div class="mc-top"><span class="mc-icon">${mod.icon}</span><div><h3>${esc(pick(mod.title))}</h3></div></div>
      <p>${esc(pick(mod.tagline))}</p>
      <div class="mc-meta">
        <span class="chip">📖 ${mod.lessons.length} شريحة/درس</span>
        <span class="chip c-accent">${p.pct}% مكتمل</span>
        ${sc ? `<span class="chip c-gold">📝 اختبار ${sc.pct}%</span>` : ''}
      </div>
    </div>`;
  }).join('');
  const html = `
  <div class="fade-in">
    <div class="hero">
      <span class="hero-tag">🔥 مراجعة ليلة الاختبار — ثنائية اللغة</span>
      <h1>مختبر التحليل العكسي والبرمجيات الخبيثة<br>Malware Reverse Engineering Masterclass</h1>
      <p>تغطية كاملة لخمس محاضرات (73 شريحة) بشرح عربي مبسّط + النص الإنجليزي الأصلي، مع كل النصوص التي كانت داخل الصور. ذاكر بالترتيب، ثم اختبر نفسك بالأسئلة المتوقعة 99.9% والاختبار الشامل.</p>
      <div class="hero-stats">
        <div class="stat"><b>5</b><span>محاضرات/وحدات</span></div>
        <div class="stat"><b>73</b><span>شريحة مشروحة</span></div>
        <div class="stat"><b>${esc(String(fp.pct))}%</b><span>تقدمك الحالي</span></div>
        <div class="stat"><b>~250</b><span>سؤال تدريبي</span></div>
      </div>
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-gold" id="hero-final">🏆 ابدأ الاختبار الشامل (40 سؤال)</button>
        <button class="btn btn-primary" id="hero-start">🚀 ابدأ المذاكرة من الوحدة 1</button>
      </div>
    </div>

    <div class="section-title">📚 خطة المذاكرة السريعة (لليلة الاختبار)</div>
    <div class="flow">
      <div class="flow-step"><div class="flow-num">1</div><div class="flow-body"><div class="fb-t">امسح الوحدات بترتيبها (15-20 دقيقة لكل وحدة)</div><div class="fb-d">اقرأ الشرح العربي واقفز بين علامات 🔥 المهم — لا تحفظ كل كلمة، افهم ثم احفظ.</div></div></div>
      <div class="flow-step"><div class="flow-num">2</div><div class="flow-body"><div class="fb-t">ذاكر 🎯 الأسئلة المتوقعة 99.9%</div><div class="fb-d">هي خلاصة كل وحدة بصيغة سؤال/جواب — الأهم على الإطلاق.</div></div></div>
      <div class="flow-step"><div class="flow-num">3</div><div class="flow-body"><div class="fb-t">اختبر نفسك: اختبار كل وحدة ثم الشامل</div><div class="fb-d">أي سؤال تخطئ فيه، ارجع لدرسه فوراً وعلّمه كمكتمل.</div></div></div>
    </div>

    <div class="section-title">🗂️ الوحدات الخمس</div>
    <div class="mod-grid">${cards}</div>
  </div>`;

  // bind
  setTimeout(() => {
    $$('.mod-card').forEach(c => c.addEventListener('click', () => {
      state.route = { type: 'module', mod: c.dataset.mod }; navigate();
    }));
    $('#hero-final')?.addEventListener('click', () => { state.route = { type: 'final' }; navigate(); });
    $('#hero-start')?.addEventListener('click', () => { state.route = { type: 'lesson', mod: window.MODULES[0].id, n: 0 }; navigate(); });
  }, 0);
  return html;
}

function viewModule(mod) {
  const p = modProgress(mod);
  const sc = state.quizScores[mod.id];
  const items = mod.lessons.map((l, i) => `
    <div class="exp-card${state.done[l.id] ? ' open' : ''}" data-lesson="${i}">
      <div class="exp-q"><span class="exp-num">${i + 1}</span><span>${esc(pick(l.title))}${state.done[l.id] ? ' ✓' : ''}</span></div>
    </div>`).join('');
  const html = `
  <div class="fade-in">
    <div class="lesson-head">
      <div class="lesson-kicker"><span class="lk-mod">${mod.icon} وحدة كاملة</span><span class="lk-slide">${mod.lessons.length} شريحة</span></div>
      <h1 class="lesson-title">${esc(pick(mod.title))}</h1>
      <p class="lesson-sub">${esc(pick(mod.tagline))} — المدرّب: ${esc(pick(mod.instructor))}</p>
    </div>
    <div class="mod-grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">
      <div class="stat"><b>${mod.lessons.length}</b><span>درس/شريحة</span></div>
      <div class="stat"><b>${p.pct}%</b><span>مكتمل</span></div>
      <div class="stat"><b>${mod.expected.length}</b><span>سؤال متوقع</span></div>
      ${sc ? `<div class="stat"><b>${sc.pct}%</b><span>نتيجة اختبار الوحدة</span></div>` : ''}
    </div>
    <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-primary" id="mod-start">▶️ ابدأ من الشريحة الأولى</button>
      <button class="btn btn-gold" id="mod-exp">🎯 الأسئلة المتوقعة</button>
      <button class="btn btn-green" id="mod-quiz">📝 اختبار الوحدة</button>
    </div>
    <div class="section-title">📖 دروس الوحدة</div>
    <div class="exp-list">${items}</div>
  </div>`;
  // bind
  setTimeout(() => {
    $('#mod-start')?.addEventListener('click', () => { state.route = { type: 'lesson', mod: mod.id, n: 0 }; navigate(); });
    $('#mod-exp')?.addEventListener('click', () => { state.route = { type: 'expected', mod: mod.id }; navigate(); });
    $('#mod-quiz')?.addEventListener('click', () => { state.route = { type: 'quiz', mod: mod.id }; navigate(); });
    $$('[data-lesson]').forEach(c => c.addEventListener('click', () => {
      state.route = { type: 'lesson', mod: mod.id, n: +c.dataset.lesson }; navigate();
    }));
  }, 0);
  return html;
}

function viewLesson(mod, n) {
  const l = mod.lessons[n];
  const prev = n > 0 ? { type: 'lesson', mod: mod.id, n: n - 1 } : (() => {
    const mi = window.MODULES.indexOf(mod);
    return mi > 0 ? { type: 'lesson', mod: window.MODULES[mi - 1].id, n: window.MODULES[mi - 1].lessons.length - 1 } : null;
  })();
  const next = n < mod.lessons.length - 1 ? { type: 'lesson', mod: mod.id, n: n + 1 } :
    { type: 'expected', mod: mod.id };
  $('#breadcrumb').textContent = `${esc(pick(mod.title))} · ${n + 1}/${mod.lessons.length}`;
  const html = `
  <div class="fade-in">
    ${renderLessonHead(l)}
    ${l.blocks.map(renderBlock).join('')}
    <div class="lesson-actions">
      <button class="btn ${state.done[l.id] ? 'btn-green' : 'btn-primary'}" id="btn-done">${state.done[l.id] ? '✓ مكتملة — اضغط للإلغاء' : '✅ علّمها كمذاكرة (مكتملة)'}</button>
    </div>
    <div class="lesson-nav">
      ${prev ? `<button class="btn btn-ghost" id="btn-prev">→ السابق</button>` : '<span></span>'}
      <button class="btn btn-primary" id="btn-next">${next.type === 'expected' ? '🎯 التالي: الأسئلة المتوقعة ←' : '← التالي'}</button>
    </div>
  </div>`;
  // bind
  setTimeout(() => {
    $('#btn-done')?.addEventListener('click', () => {
      state.done[l.id] = !state.done[l.id];
      LS.set('done', state.done);
      buildNav();
      render();
      toast(state.done[l.id] ? '✓ تم — بالتوفيق!' : 'تم إلغاء العلامة');
    });
    $('#btn-prev')?.addEventListener('click', () => { state.route = prev; navigate(); });
    $('#btn-next')?.addEventListener('click', () => { state.route = next; navigate(); });
  }, 0);
  return html;
}

function viewExpected(mod) {
  $('#breadcrumb').textContent = `${esc(pick(mod.title))} · أسئلة متوقعة`;
  const html = `
  <div class="fade-in">
    <div class="lesson-head">
      <div class="lesson-kicker"><span class="lk-mod">${mod.icon} ${esc(pick(mod.title))}</span><span class="lk-slide">99.9% متوقعة 🎯</span></div>
      <h1 class="lesson-title">الأسئلة المتوقعة بنسبة 99.9% — ${esc(pick(mod.title))}</h1>
      <p class="lesson-sub">اضغط على السؤال لتظهر الإجابة النموذجية. راجعها مرتين على الأقل قبل الاختبار.</p>
    </div>
    <div class="exp-list">
      ${mod.expected.map((e, i) => `
        <div class="exp-card" data-exp="${i}">
          <div class="exp-q"><span class="exp-num">${i + 1}</span><span>${e.q.ar}<span class="exp-q-en">${esc(e.q.en)}</span></span></div>
          <div class="exp-a">${e.a.ar}<span class="exp-a-en">${esc(e.a.en)}</span></div>
        </div>`).join('')}
    </div>
    <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-green" id="exp-quiz">📝 الآن اختبر نفسك باختبار الوحدة</button>
      <button class="btn btn-ghost" id="exp-back">→ العودة للوحدة</button>
    </div>
  </div>`;
  setTimeout(() => {
    $$('[data-exp]').forEach(c => c.addEventListener('click', () => c.classList.toggle('open')));
    $('#exp-quiz')?.addEventListener('click', () => { state.route = { type: 'quiz', mod: mod.id }; navigate(); });
    $('#exp-back')?.addEventListener('click', () => { state.route = { type: 'module', mod: mod.id }; navigate(); });
  }, 0);
  return html;
}

/* ---------------- quiz engine ---------------- */
function quizSession(questions, title, onFinish, saveKey) {
  let idx = 0, score = 0;
  const wrap = $('#content');

  function draw() {
    const q = questions[idx];
    const total = questions.length;
    const opts = q.type === 'tf'
      ? [{ ar: '✔️ صح', en: 'True' }, { ar: '❌ خطأ', en: 'False' }]
      : q.options.map(o => ({ ar: o.ar, en: o.en }));
    const correctIdx = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
    wrap.innerHTML = `
      <div class="fade-in quiz-wrap">
        <div class="quiz-head"><h2>${esc(title)}</h2><p>السؤال ${idx + 1} من ${total} · النقاط الحالية: ${score}</p></div>
        <div class="q-progress"><i style="width:${(idx / total) * 100}%"></i></div>
        <div class="q-card">
          <span class="q-tag ${q.type === 'tf' ? 'tf' : 'mcq'}">${q.type === 'tf' ? 'صح / خطأ' : 'اختيار من متعدد'}</span>
          <div class="q-text">${q.q.ar}</div>
          <div class="q-en">${esc(q.q.en)}</div>
          <div class="q-options">
            ${opts.map((o, i) => `<button class="q-opt" data-opt="${i}"><span class="opt-key">${String.fromCharCode(65 + i)}</span><span>${o.ar}${state.lang !== 'ar' ? `<span class="t-en">${esc(o.en)}</span>` : ''}</span></button>`).join('')}
          </div>
          <div class="q-feedback" id="q-fb"></div>
        </div>
        <div class="q-nav">
          <span></span>
          <button class="btn btn-primary" id="q-next" style="display:none">${idx + 1 === total ? '🏁 النتيجة' : 'السؤال التالي ←'}</button>
        </div>
      </div>`;

    $$('.q-opt').forEach(btn => btn.addEventListener('click', () => {
      const chosen = +btn.dataset.opt;
      $$('.q-opt').forEach(b => b.disabled = true);
      const ok = chosen === correctIdx;
      if (ok) score++;
      btn.classList.add(ok ? 'correct' : 'wrong');
      if (!ok) $$('.q-opt')[correctIdx]?.classList.add('correct');
      const fb = $('#q-fb');
      fb.className = 'q-feedback show ' + (ok ? 'good' : 'bad');
      fb.innerHTML = `<div class="fb-title">${ok ? '✅ إجابة صحيحة! +1' : '❌ إجابة خاطئة — احفظ التصحيح:'}</div>${q.exp.ar}<div class="fb-en">${esc(q.exp.en)}</div>`;
      $('#q-next').style.display = 'inline-flex';
    }));

    $('#q-next').addEventListener('click', () => {
      idx++;
      if (idx < total) { draw(); }
      else {
        const pct = Math.round(score / total * 100);
        onFinish(score, total, pct);
      }
    });
  }
  draw();
}

function viewQuiz(mod) {
  $('#breadcrumb').textContent = `${esc(pick(mod.title))} · اختبار الوحدة`;
  const questions = window.QUIZZES[mod.id] || [];
  const prev = state.quizScores[mod.id];
  if (prev) {
    $('#content').innerHTML = `
      <div class="fade-in quiz-wrap">
        <div class="quiz-head"><h2>📝 اختبار ${esc(pick(mod.title))}</h2></div>
        <div class="quiz-result">
          <div class="score-ring ${prev.pct >= 70 ? 'pass' : 'fail'}"><b>${prev.pct}%</b><span>${prev.score}/${prev.total}</span></div>
          <h3>${prev.pct >= 70 ? 'ممتاز! أنت جاهز 🎉' : 'تحتاج مراجعة إضافية 📚'}</h3>
          <p>${prev.pct >= 70 ? 'انتقل للوحدة التالية أو جرب الاختبار الشامل.' : 'راجع الدروس والأسئلة المتوقعة ثم أعد المحاولة.'}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn-primary" id="quiz-retry">🔄 إعادة الاختبار</button>
            <button class="btn btn-ghost" id="quiz-back">→ العودة للوحدة</button>
          </div>
        </div>
      </div>`;
    setTimeout(() => {
      $('#quiz-retry')?.addEventListener('click', () => { delete state.quizScores[mod.id]; LS.set('quizScores', state.quizScores); render(); });
      $('#quiz-back')?.addEventListener('click', () => { state.route = { type: 'module', mod: mod.id }; navigate(); });
    }, 0);
    return;
  }
  quizSession(questions, `📝 اختبار ${pick(mod.title)}`, (score, total, pct) => {
    state.quizScores[mod.id] = { score, total, pct };
    LS.set('quizScores', state.quizScores);
    buildNav();
    viewQuizResult(mod.id, score, total, pct);
  }, mod.id);
}

function viewQuizResult(modId, score, total, pct) {
  const mod = modById[modId];
  $('#content').innerHTML = `
    <div class="fade-in quiz-wrap">
      <div class="quiz-result">
        <div class="score-ring ${pct >= 70 ? 'pass' : 'fail'}"><b>${pct}%</b><span>${score}/${total}</span></div>
        <h3>${pct >= 70 ? 'ممتاز! أنت جاهز 🎉' : 'تحتاج مراجعة إضافية 📚'}</h3>
        <p>${pct >= 70 ? 'انتقل للأسئلة المتوقعة ثم للوحدة التالية.' : 'راجع الدروس والأسئلة المتوقعة 99.9% ثم أعد المحاولة.'}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-gold" id="res-exp">🎯 الأسئلة المتوقعة</button>
          <button class="btn btn-primary" id="res-retry">🔄 إعادة الاختبار</button>
          <button class="btn btn-ghost" id="res-back">→ العودة للوحدة</button>
        </div>
      </div>
    </div>`;
  setTimeout(() => {
    $('#res-exp')?.addEventListener('click', () => { state.route = { type: 'expected', mod: modId }; navigate(); });
    $('#res-retry')?.addEventListener('click', () => { delete state.quizScores[modId]; LS.set('quizScores', state.quizScores); render(); });
    $('#res-back')?.addEventListener('click', () => { state.route = { type: 'module', mod: modId }; navigate(); });
  }, 0);
}

/* ---------------- final exam with timer ---------------- */
let examTimer = null;
function viewFinal() {
  $('#breadcrumb').textContent = '🏆 الاختبار الشامل';
  const questions = window.QUIZZES.final;
  if (state.finalScore) {
    $('#content').innerHTML = `
      <div class="fade-in quiz-wrap">
        <div class="quiz-result">
          <div class="score-ring ${state.finalScore.pct >= 70 ? 'pass' : 'fail'}"><b>${state.finalScore.pct}%</b><span>${state.finalScore.score}/${state.finalScore.total}</span></div>
          <h3>${state.finalScore.pct >= 70 ? '🎉 جاهز للاختبار الحقيقي!' : '📚 راجع أكثر ثم أعد المحاولة'}</h3>
          <p>${state.finalScore.pct >= 70 ? 'أداء ممتاز — ذاكر الأسئلة المتوقعة للمراجعة الأخيرة.' : 'ركز على الوحدات التي أخطأت فيها ثم أعد الاختبار.'}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn-primary" id="fin-retry">🔄 إعادة الاختبار الشامل</button>
            <button class="btn btn-ghost" id="fin-home">→ الرئيسية</button>
          </div>
        </div>
      </div>`;
    setTimeout(() => {
      $('#fin-retry')?.addEventListener('click', () => { state.finalScore = null; LS.set('finalScore', null); render(); });
      $('#fin-home')?.addEventListener('click', () => { state.route = { type: 'home' }; navigate(); });
    }, 0);
    return;
  }

  // intro screen
  $('#content').innerHTML = `
    <div class="fade-in quiz-wrap">
      <div class="quiz-head"><h2>🏆 الاختبار الشامل النهائي</h2><p>محاكاة الاختبار الحقيقي</p></div>
      <div class="q-card" style="text-align:center">
        <p style="font-size:15px;line-height:2">📋 <b>40 سؤالاً</b> مختلطاً (صح/خطأ + اختيارات) من الوحدات الخمس.<br>
        ⏱️ الوقت المقترح: <b>45 دقيقة</b> (مؤقت تصاعدي).<br>
        🎯 النجاح من <b>70%</b> — كل سؤال بتصحيح فوري مع الشرح.<br><br>
        مستعد؟ خذ نفساً عميقاً وابدأ! 🍀</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">
          <button class="btn btn-gold" id="fin-start">🚀 ابدأ الاختبار الآن</button>
          <button class="btn btn-ghost" id="fin-cancel">→ الرئيسية</button>
        </div>
      </div>
    </div>`;
  setTimeout(() => {
    $('#fin-start')?.addEventListener('click', () => {
      const startTime = Date.now();
      examTimer = setInterval(() => {
        const el = $('#exam-time');
        if (el) {
          const s = Math.floor((Date.now() - startTime) / 1000);
          el.textContent = `⏱️ ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        }
      }, 1000);
      quizSession(questions, '🏆 الاختبار الشامل النهائي', (score, total, pct) => {
        clearInterval(examTimer);
        state.finalScore = { score, total, pct };
        LS.set('finalScore', state.finalScore);
        buildNav();
        viewFinal();
      }, 'final');
    });
    $('#fin-cancel')?.addEventListener('click', () => { state.route = { type: 'home' }; navigate(); });
  }, 0);
}

/* ---------------- router ---------------- */
function render() {
  buildNav();
  const r = state.route;
  switch (r.type) {
    case 'home': $('#content').innerHTML = viewHome(); return;
    case 'module': $('#content').innerHTML = viewModule(modById[r.mod]); return;
    case 'lesson': $('#content').innerHTML = viewLesson(modById[r.mod], r.n); return;
    case 'expected': $('#content').innerHTML = viewExpected(modById[r.mod]); return;
    case 'quiz': viewQuiz(modById[r.mod]); return;
    case 'final': viewFinal(); return;
    default: $('#content').innerHTML = viewHome();
  }
}

/* ---------------- init ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  setLang(state.lang);
  setTheme(state.theme);
  initSearch();
  buildNav();
  render();

  $$('.lang-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('#theme-toggle').addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  $('#sidebar-open').addEventListener('click', openSidebar);
  $('#sidebar-close').addEventListener('click', closeSidebar);
  $('#sidebar-overlay').addEventListener('click', closeSidebar);
  $('#btn-final').addEventListener('click', () => { state.route = { type: 'final' }; navigate(); closeSidebar(); });
  $('#btn-reset').addEventListener('click', () => {
    if (confirm('هل تريد تصفير كل التقدم ونتائج الاختبارات؟')) {
      state.done = {}; state.quizScores = {}; state.finalScore = null;
      LS.set('done', {}); LS.set('quizScores', {}); LS.set('finalScore', null);
      buildNav(); render();
      toast('تم التصفير — حظاً موفقاً 🍀');
    }
  });

  // keyboard nav
  document.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowLeft' && state.route.type === 'lesson') {
      const r = state.route;
      const mod = modById[r.mod];
      if (r.n < mod.lessons.length - 1) { state.route = { type: 'lesson', mod: r.mod, n: r.n + 1 }; navigate(); }
    }
    if (e.key === 'ArrowRight' && state.route.type === 'lesson') {
      const r = state.route;
      if (r.n > 0) { state.route = { type: 'lesson', mod: r.mod, n: r.n - 1 }; navigate(); }
    }
  });
});
})();
