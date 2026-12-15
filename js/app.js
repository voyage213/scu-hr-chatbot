/* 東吳大學人事室諮詢小幫手：介面、角色動態與問答流程 */
(function () {
  'use strict';
  const CFG = window.HR_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const chat = $('#chat'), form = $('#form'), input = $('#q'), sendBtn = $('#send');
  const stage = $('#stage'), aya = $('#aya'), ori = $('#ori');
  const ayaImg = $('#ayaImg'), oriImg = $('#oriImg'), ayaSay = $('#ayaSay'), oriSay = $('#oriSay');
  let KB = null, ENG = null, busy = false;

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
  const vBtn = document.getElementById('voiceBtn');
  function vLabel() { vBtn.textContent = V.on ? '🔊 語音開' : '🔇 語音關'; vBtn.classList.toggle('off', !V.on); }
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
    if (who === 'aya') { setAya('st_joy'); ayaSays('您好！我是東吳大學人事室專員 Aya，有任何人事問題都可以問我。'); V.say(['a_greet'], true); }
    else { setOri('ori_happy'); hop(); oriSays('我是 Ori，負責幫您翻出法規條文！'); V.say(['o_intro'], true); }
    if (!busy) idle(6000);
  }
  aya.querySelector('.sprite-wrap').addEventListener('click', () => intro('aya'));
  ori.querySelector('.sprite-wrap').addEventListener('click', () => intro('ori'));
  aya.querySelector('.sprite-wrap').title = '點我聽 Aya 自我介紹';
  ori.querySelector('.sprite-wrap').title = '點我聽 Ori 自我介紹';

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
    const av = kind === 'user' ? '<div class="av">您</div>' : '<div class="av"></div>';
    const spk = kind === 'aya-m' ? '<button class="spk" title="朗讀這段">🔊</button><button class="spk stop" title="停止朗讀">⏹</button>' : '';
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
  function refButtons(refs) {
    return '<div class="refs">' + refs.map(r =>
      `<button class="ref" data-law="${esc(r.law)}" data-art="${esc(r.art || '')}">${esc(lawName(r.law).replace(/^東吳大學/, ''))}${r.art && !/全文|沿革/.test(r.art) ? '　' + esc(r.art.length > 16 ? r.art.slice(0, 16) + '…' : r.art) : ''}</button>`
    ).join('') + '</div>';
  }
  function relatedHTML(list) {
    if (!list || !list.length) return '';
    return '<div class="related">您可能也想問：' + list.map(x => `<button data-ask="${esc(x.q)}">・${esc(x.q)}</button>`).join('') + '</div>';
  }
  function highlight(text, q) {
    let h = esc(text);
    const words = [...new Set(HREngine.tokens(HREngine.expand(q)).filter(t => t.length >= 2))].slice(0, 30);
    for (const w of words) h = h.split(esc(w)).join('<mark>' + esc(w) + '</mark>');
    return h.replace(/<\/mark><mark>/g, '');
  }
  function contactHTML(c) {
    return c ? `<div class="contact">📞 承辦窗口：${esc(c)}</div>` : '';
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
    oriSays('翻法規中…'); unlock(); V.say(['o_search'], true);
    const wait = addMsg('aya-m', '<span class="typing"><i></i><i></i><i></i></span>', 'Aya｜人事室專員');
    const res = ENG.ask(question);
    let llmText = null;
    if (CFG.LLM_ENDPOINT) llmText = await askLLM(question, res).catch(() => null);
    await new Promise(r => setTimeout(r, 650 + Math.random() * 500));
    stage.classList.remove('thinking');
    const bubble = wait.querySelector('.bubble');

    if (llmText) {
      setAya('st_joy'); ayaSays('我依相關條文整理如下。');
      V.say([{ who: 'aya', text: llmText }, 'o_found']);
      await typeInto(bubble, llmText);
      const refs = res.context.qa.flatMap(x => x.refs || []).slice(0, 4);
      if (refs.length) await oriCite(refs, '我找到的參考條文：');
    } else if (res.type === 'qa') {
      const it = res.item;
      setAya(/懲|解聘|停聘|不續聘|記過|申誡|違反/.test(it.q) ? 'st_determined' : 'st_joy');
      ayaSays('這題我來說明！');
      V.say(['a_explain', { who: 'aya', text: it.a }, 'o_found']);
      await typeInto(bubble, it.a);
      const nm = (it.contact || '').match(/[\u4e00-\u9fff]{2,3}(?=(組長|專員|組員))/);
      if (!(nm && it.a.includes(nm[0]))) bubble.insertAdjacentHTML('beforeend', contactHTML(it.contact));
      if (it.refs && it.refs.length) await oriCite(it.refs, '條文在這裡，點一下就能看全文！');
      if (res.related.length) addMsg('aya-m', relatedHTML(res.related), 'Aya｜人事室專員');
    } else if (res.type === 'articles') {
      setAya('st_focus'); ayaSays('我找到幾條相關規定。'); V.say(['a_found', 'o_found']);
      const intro = '這個問題我在現行法規中找到以下最相關的條文，請您參考。若涉及個別情形（年資、身分、期間計算等），建議再與承辦同仁確認，以免適用有誤。';
      await typeInto(bubble, intro);
      const ex = res.articles.map(a =>
        `<div class="excerpt"><b>${esc(lawName(a.law))}${/全文/.test(a.art) ? '' : '　' + esc(a.art)}</b>\n${highlight(a.text.length > 520 ? a.text.slice(0, 520) + '…' : a.text, question)}</div>`).join('');
      bubble.insertAdjacentHTML('beforeend', ex + contactHTML(res.contact || '人事室（分機 ' + (CFG.OFFICE_EXT || '5041') + '）'));
      scroll();
      await oriCite(res.articles.map(a => ({ law: a.law, art: a.art })), '完整條文請點這裡：');
      if (res.related.length) addMsg('aya-m', relatedHTML(res.related), 'Aya｜人事室專員');
    } else {
      setAya('st_unease'); ayaSays('這題我需要請承辦同仁協助…'); V.say(['a_none']);
      const t = '不好意思，這個問題在目前收錄的人事法規與常見問答中，我找不到足以作答的明確規定。為避免提供不正確的資訊，建議您換個說法再問一次（例如寫出身分與事項：「職員 婚假 天數」），或直接洽詢人事室：校總機 ' + (CFG.OFFICE_PHONE || '') + '，主任室分機 ' + (CFG.OFFICE_EXT || '5041') + '；各業務承辦人請見上方「承辦窗口」。';
      await typeInto(bubble, t);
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
    setOri('ori_happy'); hop(); oriSays('找到了！');
    addMsg('ori-m', esc(line) + refButtons(refs), 'Ori｜法規助理');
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
      mic.addEventListener('click', () => { setAya('st_unease'); ayaSays('這個瀏覽器不支援語音輸入，請改用 Chrome、Edge 或 Safari，或直接打字提問。', 6500); idle(6500); });
      return;
    }
    let rec = null, finalText = '', base = '';
    function stopRec() { if (rec) rec.stop(); }
    mic.addEventListener('click', () => {
      if (rec) return stopRec();
      if (busy) return;
      V.stop();
      rec = new SR();
      rec.lang = 'zh-TW'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
      base = input.value.trim(); finalText = '';
      rec.onstart = () => {
        mic.classList.add('rec'); mic.setAttribute('aria-label', '停止錄音');
        input.placeholder = '請說出您的問題…';
        setAya('st_focus'); ayaSays('請說，我在聽！', 4000);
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
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') ayaSays('需要允許使用麥克風，才能用說的提問喔。', 5000);
        else if (e.error === 'no-speech') ayaSays('沒有聽到聲音，請再按一次麥克風試試。', 4000);
      };
      rec.onend = () => {
        mic.classList.remove('rec'); mic.setAttribute('aria-label', '用說的提問');
        input.placeholder = '請輸入您的問題';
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
    $('#mTitle').textContent = L.name;
    $('#mMeta').innerHTML = [L.unit ? '承辦：' + esc(L.unit) : '', L.updated ? '最後修訂：' + esc(L.updated) : '',
      L.url ? `<a href="${esc(L.url)}" target="_blank" rel="noopener">開啟官方原文</a>` : ''].filter(Boolean).join('　｜　');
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
      const label = () => { btn.textContent = on ? '🎵 音樂開' : '🎵 音樂關'; btn.classList.toggle('off', !on); };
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
    const NAMES = { P01: '外雙溪校區全景', P02: '外雙溪校區（至善路望去）', P07: '綜合大樓', P08: '外雙溪校區校門', P09: '城中校區校門', P13: '鑄秋大樓' };
    $('#mTitle').textContent = '校園照片來源';
    $('#mMeta').textContent = '以下照片取自 Wikimedia Commons，依原授權條款使用（未修改內容，僅縮小尺寸）。';
    $('#mBody').innerHTML = '<ul class="credits">' + list.map(c => `<li>${esc(NAMES[c.id] || c.id)}：作者 ${esc(c.artist)}，授權 ${esc(c.license)}，<a href="${esc(c.url)}" target="_blank" rel="noopener">原始檔案</a></li>`).join('') + '</ul>';
    modal.hidden = false;
  });

  /* ---------- 分頁 ---------- */
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + b.dataset.view));
    unlock();
    if (b.dataset.view === 'laws') { setOri('ori_happy'); oriSays('全部法規都在這裡，可以搜尋條文喔！'); V.say(['o_laws'], true); }
    if (b.dataset.view === 'faq') { setAya('st_joy'); ayaSays('大家最常問的問題都整理在這裡！'); idle(4000); V.say(['a_faq'], true); }
    if (b.dataset.view === 'staff') { setAya('st_joy'); ayaSays('依業務找對承辦人，處理最快！'); idle(4000); V.say(['a_staff'], true); }
    if (b.dataset.view === 'chat') input.focus();
  });

  function renderLaws(filter) {
    const f = (filter || '').trim();
    const list = KB.laws.filter(l => l.id.startsWith('L') || l.id === 'HB');
    const ul = $('#laws'); ul.innerHTML = '';
    for (const l of list) {
      let hit = '';
      if (f) {
        if (!l.name.includes(f)) {
          const a = KB.articles.find(a => a.law === l.id && a.text.includes(f));
          if (!a) continue;
          const i = a.text.indexOf(f);
          hit = `<span class="hitline">${esc(a.art)}：…${esc(a.text.slice(Math.max(0, i - 18), i + 30))}…</span>`;
        }
      }
      const li = document.createElement('li');
      li.innerHTML = `<div><span class="ln">${esc(l.name)}</span>${hit}</div><span class="lm">${esc(l.unit)}・${esc(l.updated)}</span>`;
      li.onclick = () => openLaw(l.id, null);
      ul.appendChild(li);
    }
  }
  $('#lawSearch').addEventListener('input', (e) => renderLaws(e.target.value));

  /* ---------- 常見問題 FAQ ---------- */
  const CAT = { A: '聘任・升等・評鑑', B: '請假・休假・出勤・留停', C: '薪資・鐘點・福利・保險・退休', D: '職員・計畫人員・工讀生', E: '遴選・申訴・霸凌與獎懲', F: '人事室公告問答' };
  let faqCat = '';
  function faqList() {
    const own = KB.qa.map(x => ({ cat: x.id[0], q: x.q, a: x.a + (x.official && x.date ? '\n（人事室網站問答，刊登日期 ' + x.date + '）' : ''), refs: x.refs || [], contact: x.contact, alts: x.alts || [], kw: x.keywords || [] }));
    return own;
  }
  function renderFaq() {
    const f = ($('#faqSearch').value || '').trim();
    const list = faqList().filter(x => (!faqCat || x.cat === faqCat) &&
      (!f || (x.q + x.a + x.alts.join('') + x.kw.join('')).includes(f)));
    const box = $('#faq'); let html = '';
    for (const c of Object.keys(CAT)) {
      const items = list.filter(x => x.cat === c); if (!items.length) continue;
      html += `<h3>${esc(CAT[c])}（${items.length}）</h3>` + items.map(x => `<details><summary>${esc(x.q)}</summary>
        <div class="fa">${esc(x.a)}${x.contact ? contactHTML(x.contact) : ''}${x.refs.length ? refButtons(x.refs) : ''}
        <div><button class="askbtn" data-ask="${esc(x.q)}">請 Aya 在對話中說明 ›</button></div></div></details>`).join('');
    }
    box.innerHTML = html || '<div class="empty">找不到符合的常見問題，請改用「線上諮詢」直接提問。</div>';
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
    $('#faqCats').innerHTML = `<button class="on" data-c="">全部（${n('')}）</button>` +
      Object.keys(CAT).filter(c => n(c)).map(c => `<button data-c="${c}">${esc(CAT[c])}（${n(c)}）</button>`).join('');
  }

  function renderStaff() {
    $('#staff').innerHTML = KB.staff.map(s => `<div class="card"><span class="e">分機 ${esc(s.ext)}</span>
      <div class="t">${esc(s.title)}</div><h4>${esc(s.name)}</h4>
      <ul>${s.duties.filter(d => !/其他交辦/.test(d)).map(d => '<li>' + esc(d.replace(/^[一二三四五六七八九十]+、\s*/, '')) + '</li>').join('')}</ul></div>`).join('');
  }

  const CHIPS = ['專任教師請假規定', '職員年度休假天數', '教師休假（學術休假）資格', '升等送件時間', '教師評鑑免評條件',
    '鐘點費怎麼計算', '主管職務加給', '團體保險自費加保', '眷屬健保加保', '退休何時申請', '留職停薪條件', '計畫人員約用', '工讀生勞健保', '職員考核等第'];
  $('#chips').innerHTML = CHIPS.map(c => `<button class="chip" data-ask="${esc(c)}">${esc(c)}</button>`).join('');
  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });

  /* ---------- 啟動 ---------- */
  fetch('data/kb.json', { cache: 'no-cache' }).then(r => r.json()).then(kb => {
    KB = kb; ENG = new HREngine.Engine(kb);
    $('#built').textContent = kb.built || '';
    renderLaws(''); renderStaff(); renderFaqCats(); renderFaq();
    setAya('st_joy');
    ayaSays('您好！我是人事室專員 Aya，有任何人事問題都可以問我。');
    setTimeout(() => { hop(); oriSays('我是 Ori，負責幫您翻出法規條文！'); }, 1200);
    addMsg('aya-m', esc(`您好，我是東吳大學人事室的 Aya，很高興為您服務。\n我熟悉本校 ${kb.laws.filter(l => l.id.startsWith('L')).length} 部人事相關法規、教師手冊與人事室常見問答，可以回答請假、休假、聘任升等、教師評鑑、薪資鐘點、保險退休、計畫人員與工讀生等問題。\n請直接輸入您的問題，或點下方常見主題。`), 'Aya｜人事室專員');
    idle(5000);
  }).catch(() => addMsg('aya-m', '資料載入失敗，請重新整理頁面。', 'Aya'));
})();
