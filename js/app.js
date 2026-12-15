/* 東吳大學人事室諮詢小幫手：介面、角色動態與問答流程 */
(function () {
  'use strict';
  const CFG = window.HR_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const chat = $('#chat'), form = $('#form'), input = $('#q'), sendBtn = $('#send');
  const stage = $('#stage'), aya = $('#aya'), ori = $('#ori');
  const ayaImg = $('#ayaImg'), oriImg = $('#oriImg'), ayaSay = $('#ayaSay'), oriSay = $('#oriSay');
  let KB = null, ENG = null, busy = false;
  const I = window.HRI18N, t = I.t, LANG = I.lang;
  I.apply();

  /* ---------- 角色 ---------- */
  const IMG = (n) => 'assets/img/' + n + '.webp';
  const preload = ['ori_full', 'ori_think', 'ori_happy'];
  preload.forEach(n => { const i = new Image(); i.src = IMG(n); });

  // Aya 全身立繪：五種表情（微笑、專注、回想、不安、堅定），其他狀態以微笑呈現
  const BODY = { st_joy: 'joy', st_smile: 'joy', st_amused: 'joy', st_focus: 'focus', st_recall: 'recall', st_unease: 'unease', st_determined: 'determined' };
  ['joy', 'focus', 'recall', 'unease', 'determined'].forEach(b => { const i = new Image(); i.src = IMG('aya_b_' + b); });
  function setAya(n) {
    const b = 'aya_b_' + (BODY[n] || 'joy');
    if (ayaImg.dataset.n === b) return;
    ayaImg.style.opacity = .35;
    setTimeout(() => { ayaImg.src = IMG(b); ayaImg.dataset.n = b; ayaImg.style.opacity = 1; }, 110);
  }
  function setOri(n) { if (oriImg.dataset.n !== n) { oriImg.src = IMG(n); oriImg.dataset.n = n; } }
  let sayT1, sayT2;
  function ayaSays(t, ms = 5200) { ayaSay.textContent = t; ayaSay.classList.add('show'); clearTimeout(sayT1); sayT1 = setTimeout(() => ayaSay.classList.remove('show'), ms); }
  function oriSays(t, ms = 4200) { oriSay.textContent = t; oriSay.classList.add('show'); clearTimeout(sayT2); sayT2 = setTimeout(() => oriSay.classList.remove('show'), ms); }
  function hop() { ori.classList.remove('hop'); void ori.offsetWidth; ori.classList.add('hop'); }

  /* ---------- 語音 ---------- */
  const V = window.HRVoice;
  V.speechLang = t('speech');
  // 非中文版：固定台詞優先播放該語言的 ElevenLabs 錄音（assets/voice/<lang>/，清單見 clips.json），沒有錄音的改用文字朗讀
  if (LANG !== 'zh') {
    const MAP = { a_greet: 'ayaIntro', o_intro: 'oriIntro', a_explain: 'explain', a_found: 'foundSome', a_none: 'needStaff', a_staff: 'sayStaff', a_faq: 'sayFaq', o_search: 'searching', o_found: 'found', o_laws: 'sayLaws' };
    let have = new Set();
    fetch('assets/voice/clips.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { have = new Set(j[LANG] || []); }).catch(() => {});
    const say0 = V.say;
    V.say = (items, i) => say0(items.map(n => typeof n !== 'string' ? n
      : have.has(n) ? { clip: LANG + '/' + n, who: n[0] === 'o' ? 'ori' : 'aya' }
      : { who: n[0] === 'o' ? 'ori' : 'aya', text: t(MAP[n]) }), i);
  }
  const vBtn = document.getElementById('voiceBtn');
  // 手機上只顯示圖示，文字放在 .vt 裡
  const iconLabel = (b, str) => { const ic = Array.from(str)[0]; const sp = document.createElement('span'); sp.className = 'vt'; sp.textContent = str.slice(ic.length); b.replaceChildren(ic, sp); b.title = str.slice(ic.length).trim(); };
  function vLabel() { iconLabel(vBtn, V.on ? t('voice_on') : t('voice_off')); vBtn.classList.toggle('off', !V.on); }
  V.onStart = (who) => { (who === 'ori' ? ori : aya).classList.add('speaking'); };
  V.onEnd = (who) => { (who === 'ori' ? ori : aya).classList.remove('speaking'); };
  vBtn.addEventListener('click', (e) => { e.stopPropagation(); V.unlocked = true; vLabel(V.toggle()); if (V.on) V.say(['a_greet'], true); });
  vLabel();
  let greeted = false;
  function unlock() {
    if (V.unlocked && greeted) return;
    V.unlocked = true;
    if (!greeted) { greeted = true; V.say(['a_greet', 'o_intro']); }
  }
  document.addEventListener('pointerdown', unlock, { once: true, capture: true });
  document.addEventListener('keydown', unlock, { once: true, capture: true });

  /* 點角色：自我介紹 */
  function intro(who) {
    V.unlocked = true; greeted = true;
    if (!V.on) vLabel(V.toggle());
    if (who === 'aya') { setAya('st_joy'); ayaSays(t('ayaIntro')); V.say(['a_greet'], true); }
    else { setOri('ori_happy'); hop(); oriSays(t('oriIntro')); V.say(['o_intro'], true); }
    if (!busy) idle(6000);
  }
  aya.querySelector('.sprite-wrap').addEventListener('click', () => intro('aya'));
  ori.querySelector('.sprite-wrap').addEventListener('click', () => intro('ori'));
  aya.querySelector('.sprite-wrap').title = LANG === 'zh' ? '點我聽 Aya 自我介紹' : 'Aya';
  ori.querySelector('.sprite-wrap').title = LANG === 'zh' ? '點我聽 Ori 自我介紹' : 'Ori';

  let idleT;
  function idle(delay = 7000) {
    clearTimeout(idleT);
    idleT = setTimeout(() => { setAya('st_joy'); setOri('ori_full'); aya.classList.remove('talk'); }, delay);
  }
  // 閒置時偶爾換個表情
  setInterval(() => {
    if (busy || document.activeElement === input) return;
    const r = Math.random();
    if (r < .2) { setOri('ori_think'); setTimeout(() => !busy && setOri('ori_full'), 2200); }
  }, 9000);

  input.addEventListener('focus', () => { if (!busy) { setAya('st_focus'); } });
  input.addEventListener('blur', () => { if (!busy) idle(1500); });
  input.addEventListener('input', () => {
    input.style.height = 'auto'; input.style.height = Math.min(Math.max(input.scrollHeight, 64), 160) + 'px';
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });

  /* ---------- 訊息 ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function addMsg(kind, html, who) {
    const m = document.createElement('div');
    m.className = 'msg ' + kind;
    const av = kind === 'user' ? '<div class="av">' + t('you') + '</div>' : '<div class="av"></div>';
    const spk = kind === 'aya-m' ? '<button class="spk" title="' + t('spk') + '">🔊</button><button class="spk stop" title="' + t('spk_stop') + '">⏹</button>' : '';
    m.innerHTML = av + '<div class="body">' + (who ? '<div class="who">' + who + spk + '</div>' : '') + '<div class="bubble">' + html + '</div></div>';
    chat.appendChild(m);
    chat.scrollTop = chat.scrollHeight;
    return m;
  }
  const scroll = () => { chat.scrollTop = chat.scrollHeight; };

  function typeInto(el, text, speed = 14) {
    return new Promise(res => {
      let i = 0; aya.classList.add('talk');
      const step = () => {
        const n = Math.max(1, Math.round(text.length / 160));
        i += n; el.textContent = text.slice(0, i); scroll();
        if (i < text.length) setTimeout(step, speed); else { aya.classList.remove('talk'); res(); }
      };
      step();
    });
  }

  function lawName(id) { return (ENG.lawById[id] || {}).name || id; }
  function lawZh(id) { return (ENG.lawById[id] || {}).zh || ''; }
  // 條次標示：第十二條之一 → Art. 12-1／第12条の1／제12조의1
  function artLabel(art) {
    if (LANG === 'zh' || !art) return art;
    const D = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    const num = (z) => { if (/^\d+$/.test(z)) return +z; let n = 0, cur = 0; for (const c of z) { if (c === '十') { n += (cur || 1) * 10; cur = 0; } else if (c === '百') { n += (cur || 1) * 100; cur = 0; } else cur = D[c] || 0; } return n + cur; };
    return art.replace(/第([一二三四五六七八九十百\d]+)條(?:之([一二三四五六七八九十\d]+))?/g, (m, x, y) => {
      const n = num(x), k = y ? num(y) : 0;
      return LANG === 'en' ? 'Art. ' + n + (k ? '-' + k : '') : LANG === 'ja' ? '第' + n + '条' + (k ? 'の' + k : '') : '제' + n + '조' + (k ? '의' + k : '');
    });
  }
  function refButtons(refs) {
    return '<div class="refs">' + refs.map(r =>
      `<button class="ref" data-law="${esc(r.law)}" data-art="${esc(r.art || '')}">${esc(lawName(r.law).replace(/^東吳大學/, ''))}${r.art && !/全文|沿革/.test(r.art) ? '　' + esc(artLabel(r.art.length > 16 ? r.art.slice(0, 16) + '…' : r.art)) : ''}</button>`
    ).join('') + '</div>';
  }
  function relatedHTML(list) {
    if (!list || !list.length) return '';
    return '<div class="related">' + esc(t('related')) + list.map(x => `<button data-ask="${esc(x.q)}">・${esc(x.q)}</button>`).join('') + '</div>';
  }
  function highlight(text, q) {
    let h = esc(text);
    const words = [...new Set(HREngine.tokens(HREngine.expand(q, LANG)).filter(t => t.length >= 2))].slice(0, 30);
    for (const w of words) h = h.split(esc(w)).join('<mark>' + esc(w) + '</mark>');
    return h.replace(/<\/mark><mark>/g, '');
  }
  function contactHTML(c) {
    return c ? `<div class="contact">📞 ${esc(t('contact'))}${esc(c)}</div>` : '';
  }

  /* ---------- 問答流程 ---------- */
  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    busy = true; sendBtn.disabled = true;
    document.getElementById('view-chat').classList.remove('landing'); document.body.classList.add('chatting');
    addMsg('user', esc(question));
    input.value = ''; input.style.height = 'auto';

    // 思考中
    stage.classList.add('thinking'); setAya('st_recall'); setOri('ori_think');
    oriSays(t('searching')); unlock(); V.say(['o_search'], true);
    const wait = addMsg('aya-m', '<span class="typing"><i></i><i></i><i></i></span>', t('aya_who'));
    const res = ENG.ask(question);
    let llmText = null;
    if (CFG.LLM_ENDPOINT) llmText = await askLLM(question, res).catch(() => null);
    await new Promise(r => setTimeout(r, 650 + Math.random() * 500));
    stage.classList.remove('thinking');
    const bubble = wait.querySelector('.bubble');

    if (llmText) {
      setAya('st_joy'); ayaSays(t('llm'));
      V.say([{ who: 'aya', text: llmText }, 'o_found']);
      await typeInto(bubble, llmText);
      const refs = res.context.qa.flatMap(x => x.refs || []).slice(0, 4);
      if (refs.length) await oriCite(refs, t('citeLlm'));
    } else if (res.type === 'qa') {
      const it = res.item;
      setAya(/懲|解聘|停聘|不續聘|記過|申誡|違反/.test(it.q) ? 'st_determined' : 'st_joy');
      ayaSays(t('explain'));
      V.say(['a_explain', { who: 'aya', text: it.a }, 'o_found']);
      await typeInto(bubble, it.a);
      const nm = (it.contact || '').match(LANG === 'zh' ? /[\u4e00-\u9fff]{2,3}(?=(組長|專員|組員))/ : /[\u4e00-\u9fff]{2,3}/);
      if (!(nm && it.a.includes(nm[0]))) bubble.insertAdjacentHTML('beforeend', contactHTML(it.contact));
      if (it.refs && it.refs.length) await oriCite(it.refs, t('citeQa'));
      if (res.related.length) addMsg('aya-m', relatedHTML(res.related), t('aya_who'));
    } else if (res.type === 'articles') {
      setAya('st_focus'); ayaSays(t('foundSome')); V.say(['a_found', 'o_found']);
      const intro = t('artsIntro');
      await typeInto(bubble, intro);
      const ex = res.articles.map(a =>
        `<div class="excerpt"><b>${esc(lawZh(a.law) || lawName(a.law))}${/全文/.test(a.art) ? '' : '　' + esc(a.art)}</b>\n${highlight(a.text.length > 520 ? a.text.slice(0, 520) + '…' : a.text, question)}</div>`).join('');
      bubble.insertAdjacentHTML('beforeend', ex + contactHTML(res.contact || t('office', CFG.OFFICE_EXT || '5041')));
      scroll();
      await oriCite(res.articles.map(a => ({ law: a.law, art: a.art })), t('citeArts'));
      if (res.related.length) addMsg('aya-m', relatedHTML(res.related), t('aya_who'));
    } else {
      setAya('st_unease'); ayaSays(t('needStaff')); V.say(['a_none']);
      await typeInto(bubble, t('none', CFG.OFFICE_PHONE || '', CFG.OFFICE_EXT || '5041'));
      if (res.related.length) bubble.insertAdjacentHTML('beforeend', relatedHTML(res.related));
    }
    scroll();
    busy = false; sendBtn.disabled = false;
    idle(6500);
  }

  async function oriCite(refs, line) {
    const seen = new Set();
    refs = refs.filter(r => { const k = r.law + r.art; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
    await new Promise(r => setTimeout(r, 300));
    setOri('ori_happy'); hop(); oriSays(t('found'));
    addMsg('ori-m', esc(line) + refButtons(refs), t('ori_who'));
  }

  async function askLLM(question, res) {
    const ctx = res.context;
    const payload = {
      question,
      qa: ctx.qa.map(x => ({ q: x.q, a: x.a, contact: x.contact })),
      articles: ctx.articles.map(a => ({ law: lawName(a.law), art: a.art, text: a.text.slice(0, 1500) }))
    };
    const r = await fetch(CFG.LLM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!r.ok) throw new Error('llm');
    const j = await r.json();
    return j.answer || null;
  }

  /* ---------- 語音輸入 ---------- */
  (function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const mic = document.getElementById('mic');
    if (!mic) return;
    if (!SR) {
      mic.addEventListener('click', () => { setAya('st_unease'); ayaSays(t('micNo'), 6500); idle(6500); });
      return;
    }
    let rec = null, finalText = '', base = '';
    function stopRec() { if (rec) rec.stop(); }
    mic.addEventListener('click', () => {
      if (rec) return stopRec();
      if (busy) return;
      V.stop();
      rec = new SR();
      rec.lang = t('speech'); rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
      base = input.value.trim(); finalText = '';
      rec.onstart = () => {
        mic.classList.add('rec'); mic.setAttribute('aria-label', t('mic_stop'));
        input.placeholder = t('ph_rec');
        setAya('st_focus'); ayaSays(t('micListen'), 4000);
      };
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) finalText += t; else interim += t;
        }
        input.value = base + finalText + interim;
        input.dispatchEvent(new Event('input'));
      };
      rec.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') ayaSays(t('micDenied'), 5000);
        else if (e.error === 'no-speech') ayaSays(t('micNoSpeech'), 4000);
      };
      rec.onend = () => {
        mic.classList.remove('rec'); mic.setAttribute('aria-label', t('mic'));
        input.placeholder = t('ph');
        rec = null;
        const q = input.value.trim();
        if (finalText.trim() && q) ask(q); else if (!busy) idle(2000);
      };
      try { rec.start(); } catch (err) { rec = null; }
    });
  })();

  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  chat.addEventListener('click', (e) => {
    const sp = e.target.closest('.spk');
    if (sp) {
      V.unlocked = true;
      if (sp.classList.contains('stop')) return V.stop();
      if (!V.on) vLabel(V.toggle());
      const b = sp.closest('.body').querySelector('.bubble');
      const t = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('') || b.innerText;
      return V.say([{ who: 'aya', text: t }], true);
    }
    const a = e.target.closest('[data-ask]'); if (a) return ask(a.dataset.ask);
    const r = e.target.closest('.ref'); if (r) openLaw(r.dataset.law, r.dataset.art);
  });

  /* ---------- 條文視窗 ---------- */
  const modal = $('#modal');
  function openLaw(id, art) {
    const L = ENG.lawById[id]; if (!L) return;
    $('#mTitle').innerHTML = esc(L.name) + (L.zh ? `<small class="zh-name">${esc(L.zh)}</small>` : '');
    $('#mMeta').innerHTML = [L.unit ? esc(t('unit')) + esc(L.unit) : '', L.updated ? esc(t('updated')) + esc(L.updated) : '',
      L.url ? `<a href="${esc(L.url)}" target="_blank" rel="noopener">${esc(t('openOrig'))}</a>` : '', L.zh ? esc(t('lawsNote')) : ''].filter(Boolean).join('　｜　');
    const arts = KB.articles.filter(a => a.law === id);
    const target = art ? ENG.findArticle(id, art) : null;
    $('#mBody').innerHTML = arts.map(a =>
      `<div class="art${a === target ? ' hl' : ''}" ${a === target ? 'id="hlArt"' : ''}><b>${esc(a.q || a.art)}</b>\n${esc(a.text)}</div>`).join('');
    modal.hidden = false;
    const h = document.getElementById('hlArt'); if (h) setTimeout(() => h.scrollIntoView({ block: 'center' }), 50);
    else $('.modal-card').scrollTop = 0;
  }
  $('#mClose').onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.hidden = true; });

  /* ---------- 背景音樂（assets/music/bgm.mp3，預設關閉，說話時自動調小） ---------- */
  (function () {
    const btn = document.getElementById('musicBtn');
    const SRC = 'assets/music/bgm.mp3';
    const VOL = 0.22, DUCK = 0.06;
    fetch(SRC, { method: 'HEAD', cache: 'no-cache' }).then(r => {
      if (!r.ok) return;
      btn.hidden = false;
      const bgm = new Audio(SRC); bgm.loop = true; bgm.volume = VOL; bgm.preload = 'none';
      let on = localStorage.getItem('hrMusic') === 'on';
      const label = () => { iconLabel(btn, on ? t('music_on') : t('music_off')); btn.classList.toggle('off', !on); };
      const fade = (to) => { const st = bgm.volume, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 600); bgm.volume = st + (to - st) * k; if (k < 1) requestAnimationFrame(f); })(t0); };
      const play = () => { if (on) bgm.play().catch(() => {}); };
      label();
      btn.addEventListener('click', () => { on = !on; localStorage.setItem('hrMusic', on ? 'on' : 'off'); label(); on ? play() : bgm.pause(); });
      document.addEventListener('pointerdown', play, { once: true });
      // Aya、Ori 說話時把音樂調小
      const s0 = V.onStart, e0 = V.onEnd;
      V.onStart = (w) => { s0 && s0(w); fade(DUCK); };
      V.onEnd = (w) => { e0 && e0(w); fade(VOL); };
    }).catch(() => {});
  })();

  /* ---------- 校園照片輪播 ---------- */
  (function () {
    const ph = document.querySelectorAll('.stage-photos div'); let k = 0;
    if (!ph.length) return;
    ph[0].classList.add('on');
    setInterval(() => { ph[k].classList.remove('on'); k = (k + 1) % ph.length; ph[k].classList.add('on'); }, 8000);
  })();

  /* ---------- 照片來源 ---------- */
  document.getElementById('creditBtn').addEventListener('click', async () => {
    const list = await fetch('assets/bg/credits.json').then(r => r.json()).catch(() => []);
    const NAMES = t('credNames');
    $('#mTitle').textContent = t('credTitle');
    $('#mMeta').textContent = t('credMeta');
    $('#mBody').innerHTML = '<ul class="credits">' + list.map(c => `<li>${esc(t('credLine', NAMES[c.id] || c.id, c.artist, c.license))}<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(t('credFile'))}</a></li>`).join('') + '</ul>';
    modal.hidden = false;
  });

  /* ---------- 語言切換 ---------- */
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    localStorage.setItem('hrLang', b.dataset.lang);
    const u = new URL(location.href); u.searchParams.set('lang', b.dataset.lang); location.href = u.toString();
  }));

  /* ---------- 分頁 ---------- */
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + b.dataset.view));
    unlock();
    if (b.dataset.view === 'laws') { setOri('ori_happy'); oriSays(t('sayLaws')); V.say(['o_laws'], true); }
    if (b.dataset.view === 'faq') { setAya('st_joy'); ayaSays(t('sayFaq')); idle(4000); V.say(['a_faq'], true); }
    if (b.dataset.view === 'staff') { setAya('st_joy'); ayaSays(t('sayStaff')); idle(4000); V.say(['a_staff'], true); }
    if (b.dataset.view === 'chat') input.focus();
  });

  function renderLaws(filter) {
    const f = (filter || '').trim();
    const list = KB.laws.filter(l => l.id.startsWith('L') || l.id === 'HB');
    const ul = $('#laws'); ul.innerHTML = '';
    for (const l of list) {
      let hit = '';
      if (f) {
        if (!l.name.toLowerCase().includes(f.toLowerCase()) && !(l.zh || '').includes(f)) {
          const a = KB.articles.find(a => a.law === l.id && a.text.includes(f));
          if (!a) continue;
          const i = a.text.indexOf(f);
          hit = `<span class="hitline">${esc(a.art)}：…${esc(a.text.slice(Math.max(0, i - 18), i + 30))}…</span>`;
        }
      }
      const li = document.createElement('li');
      li.innerHTML = `<div><span class="ln">${esc(l.name)}</span>${l.zh ? `<span class="ln-zh">${esc(l.zh)}</span>` : ''}${hit}</div><span class="lm">${esc(l.unit)}・${esc(l.updated)}</span>`;
      li.onclick = () => openLaw(l.id, null);
      ul.appendChild(li);
    }
  }
  $('#lawSearch').addEventListener('input', (e) => renderLaws(e.target.value));

  /* ---------- 常見問題 FAQ ---------- */
  const CAT = t('cats');
  let faqCat = '';
  function faqList() {
    const own = KB.qa.map(x => ({ cat: x.id[0], q: x.q, a: x.a + (x.official && x.date ? '\n' + t('official', x.date) : ''), refs: x.refs || [], contact: x.contact, alts: x.alts || [], kw: x.keywords || [] }));
    return own;
  }
  function renderFaq() {
    const f = ($('#faqSearch').value || '').trim();
    const list = faqList().filter(x => (!faqCat || x.cat === faqCat) &&
      (!f || (x.q + x.a + x.alts.join('') + x.kw.join('')).toLowerCase().includes(f.toLowerCase())));
    const box = $('#faq'); let html = '';
    for (const c of Object.keys(CAT)) {
      const items = list.filter(x => x.cat === c); if (!items.length) continue;
      html += `<h3>${esc(CAT[c])}（${items.length}）</h3>` + items.map(x => `<details><summary>${esc(x.q)}</summary>
        <div class="fa">${esc(x.a)}${x.contact ? contactHTML(x.contact) : ''}${x.refs.length ? refButtons(x.refs) : ''}
        <div><button class="askbtn" data-ask="${esc(x.q)}">${esc(t('askBtn'))}</button></div></div></details>`).join('');
    }
    box.innerHTML = html || '<div class="empty">' + esc(t('faqEmpty')) + '</div>';
  }
  $('#faqSearch').addEventListener('input', renderFaq);
  $('#faqCats').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    faqCat = b.dataset.c; document.querySelectorAll('#faqCats button').forEach(x => x.classList.toggle('on', x === b)); renderFaq();
  });
  $('#faq').addEventListener('click', (e) => {
    const r = e.target.closest('.ref'); if (r) return openLaw(r.dataset.law, r.dataset.art);
    const a = e.target.closest('[data-ask]');
    if (a) { document.querySelector('.tab[data-view="chat"]').click(); ask(a.dataset.ask); }
  });
  function renderFaqCats() {
    const n = (c) => KB.qa.filter(x => !c || x.id[0] === c).length;
    $('#faqCats').innerHTML = `<button class="on" data-c="">${esc(t('all'))}（${n('')}）</button>` +
      Object.keys(CAT).filter(c => n(c)).map(c => `<button data-c="${c}">${esc(CAT[c])}（${n(c)}）</button>`).join('');
  }

  function renderStaff() {
    $('#staff').innerHTML = KB.staff.map(s => `<div class="card"><span class="e">${esc(t('ext'))}${esc(s.ext)}</span>
      <div class="t">${esc(s.title)}${s.zhTitle && s.zhTitle !== s.title ? '　' + esc(s.zhTitle) : ''}</div><h4>${esc(s.name)}</h4>
      <ul>${s.duties.filter(d => !/其他交辦/.test(d)).map(d => '<li>' + esc(d.replace(/^[一二三四五六七八九十]+、\s*/, '')) + '</li>').join('')}</ul></div>`).join('');
  }

  const CHIPS = ['專任教師請假規定', '職員年度休假天數', '教師休假（學術休假）資格', '升等送件時間', '教師評鑑免評條件',
    '鐘點費怎麼計算', '主管職務加給', '團體保險自費加保', '眷屬健保加保', '退休何時申請', '留職停薪條件', '計畫人員約用', '工讀生勞健保', '職員考核等第'];
  function renderChips(CHIPS) {
  $('#chips').innerHTML = CHIPS.map(c => `<button class="chip" data-ask="${esc(c)}">${esc(c)}</button>`).join('');
  }
  if (LANG === 'zh') renderChips(CHIPS);
  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });

  /* ---------- 啟動 ---------- */
  const getJSON = (u) => fetch(u, { cache: 'no-cache' }).then(r => r.json());
  Promise.all([getJSON('data/kb.json'), LANG === 'zh' ? null : getJSON('data/i18n/kb_' + LANG + '.json')]).then(([kb, ov]) => {
    if (ov) {
      // 多語覆蓋：問答、法規名稱、承辦人職稱與業務改為所選語言；條文本文維持中文
      kb.qa = kb.qa.filter(x => ov.qa[x.id]).map(x => Object.assign({}, x, ov.qa[x.id], { zq: x.q + ' ' + (x.alts || []).join(' ') }));
      kb.laws = kb.laws.map(l => Object.assign({}, l, { zh: l.name, name: ov.laws[l.id] || l.name }));
      kb.staff = kb.staff.map((s, i) => Object.assign({}, s, ov.staff[i] ? { zhTitle: s.title, title: ov.staff[i].title, duties: ov.staff[i].duties } : {}));
      renderChips(ov.chips || []);
    }
    KB = kb; ENG = new HREngine.Engine(kb, LANG);
    $('#built').textContent = kb.built || '';
    renderLaws(''); renderStaff(); renderFaqCats(); renderFaq();
    setAya('st_joy');
    ayaSays(t('ayaHello'));
    setTimeout(() => { hop(); oriSays(t('oriIntro')); }, 1200);
    addMsg('aya-m', esc(t('welcome', kb.laws.filter(l => l.id.startsWith('L')).length)), t('aya_who'));
    idle(5000);
  }).catch(() => addMsg('aya-m', esc(t('loadFail')), 'Aya'));
})();
