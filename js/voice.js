/* Aya 與 Ori 的語音：固定台詞用 ElevenLabs 預錄檔（Aya＝Heidi，Ori＝Lulu），
 * 回答內容若設定 TTS_ENDPOINT 則由 ElevenLabs 即時合成，否則用瀏覽器內建中文語音。 */
(function () {
  'use strict';
  const CFG = window.HR_CONFIG || {};
  const CLIPS = {
    a_greet: 'assets/voice/a_greet.mp3', a_explain: 'assets/voice/a_explain.mp3', a_found: 'assets/voice/a_found.mp3',
    a_none: 'assets/voice/a_none.mp3', a_staff: 'assets/voice/a_staff.mp3', a_faq: 'assets/voice/a_faq.mp3',
    o_intro: 'assets/voice/o_intro.mp3', o_search: 'assets/voice/o_search.mp3', o_found: 'assets/voice/o_found.mp3',
    o_laws: 'assets/voice/o_laws.mp3'
  };
  const V = {
    on: localStorage.getItem('hrVoice') !== 'off',
    unlocked: false,
    queue: [], playing: null, gen: 0,
    onStart: null, onEnd: null // (who) => void，由 app.js 設定角色動畫
  };

  function speakable(text) {
    return String(text)
      .replace(/^(依據|Basis|根拠|근거)[:：].*$/gm, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/（分機\s*(\d+)[^）]*）/g, '，分機$1。')
      .replace(/[（）()「」『』]/g, '，')
      .replace(/\n+/g, '。')
      .replace(/[。，]{2,}/g, '。')
      .slice(0, 1400);
  }

  // 依介面語言挑選瀏覽器語音（優先女聲）
  let zhVoice = null, oriVoice = null;
  function pickVoice() {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const L = V.speechLang || 'zh-TW', base = L.slice(0, 2);
    const same = vs.filter(v => v.lang.replace('_', '-').toLowerCase() === L.toLowerCase());
    const fem = /Mei-?Jia|美佳|Flo|Sandy|Shelley|Hsiao|曉|Yating|Hanhan|Samantha|Ava|Allison|Susan|Kyoko|O-?ren|Nanami|Yuna|Sora|Female/i;
    zhVoice = same.find(v => fem.test(v.name)) || same[0] || vs.find(v => v.lang.toLowerCase().startsWith(base)) || null;
    // 外語版 Ori：同語言的成年男聲，和 Aya 區隔；找不到就沿用同一個聲音、音調調低
    const male = /Daniel|Alex|Fred|Tom|Aaron|Arthur|Oliver|Gordon|Reed|Eddy|Rocko|Ralph|Otoya|Hattori|Ichiro|Keita|Thomas|Nicolas|Paul|Henri|Jacques|Minsu|InJoon|Hyunsu|Male/i;
    const pool = same.length ? same : vs.filter(v => v.lang.toLowerCase().startsWith(base));
    oriVoice = pool.find(v => male.test(v.name) && v !== zhVoice) || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function playAudio(src, who, gen) {
    return new Promise(res => {
      const a = new Audio(src);
      V.playing = { stop: () => { a.pause(); res(); } };
      a.onplay = () => V.onStart && V.onStart(who);
      a.onended = a.onerror = () => res();
      a.play().catch(() => res());
    }).then(() => { if (gen === V.gen) V.onEnd && V.onEnd(who); });
  }

  async function ttsRemote(text, who, gen) {
    const r = await fetch(CFG.TTS_ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: who })
    });
    if (!r.ok) throw new Error('tts');
    const url = URL.createObjectURL(await r.blob());
    await playAudio(url, who, gen);
    URL.revokeObjectURL(url);
  }

  function ttsBrowser(text, who, gen) {
    return new Promise(res => {
      if (!window.speechSynthesis) return res();
      const u = new SpeechSynthesisUtterance(text);
      if (!zhVoice || !zhVoice.lang.toLowerCase().startsWith((V.speechLang || 'zh').slice(0, 2))) pickVoice();
      u.lang = V.speechLang || 'zh-TW'; if (zhVoice) u.voice = zhVoice;
      const zh0 = !V.speechLang || V.speechLang.startsWith('zh');
      if (!zh0 && who === 'ori' && oriVoice) u.voice = oriVoice;
      // 外語版 Aya 用較高、較明亮的女聲
      const zh = !V.speechLang || V.speechLang.startsWith('zh');
      // 外語版 Ori 用一般成年人的聲音（有男聲用男聲，否則音調調低），和 Aya 的高音女聲區隔
      u.rate = who === 'ori' ? (zh ? 1.12 : 1.0) : 1.04; u.pitch = who === 'ori' ? (zh ? 1.5 : (oriVoice ? 1.0 : 0.8)) : (zh ? 1.08 : 1.35);
      u.onstart = () => V.onStart && V.onStart(who);
      u.onend = u.onerror = () => res();
      V.playing = { stop: () => { speechSynthesis.cancel(); res(); } };
      speechSynthesis.speak(u);
    }).then(() => { if (gen === V.gen) V.onEnd && V.onEnd(who); });
  }

  async function run() {
    if (V.busy) return;
    V.busy = true;
    while (V.queue.length) {
      const it = V.queue.shift(), gen = V.gen;
      try {
        if (it.clip) await playAudio(CLIPS[it.clip] || 'assets/voice/' + it.clip + '.mp3', it.who, gen);
        else if (CFG.TTS_ENDPOINT) await ttsRemote(speakable(it.text), it.who, gen).catch(() => ttsBrowser(speakable(it.text), it.who, gen));
        else await ttsBrowser(speakable(it.text), it.who, gen);
      } catch (e) { /* 略過 */ }
      if (gen !== V.gen) break;
    }
    V.playing = null; V.busy = false;
  }

  V.say = function (items, interrupt) {
    if (!V.on || !V.unlocked) return;
    if (interrupt) V.stop();
    V.queue.push(...items.map(x => (typeof x === 'string' ? { clip: x, who: x[0] === 'o' ? 'ori' : 'aya' } : x)));
    run();
  };
  V.stop = function () {
    V.gen++; V.queue = [];
    if (V.playing) V.playing.stop();
    if (window.speechSynthesis) speechSynthesis.cancel();
    V.onEnd && V.onEnd('aya'); V.onEnd && V.onEnd('ori');
  };
  V.toggle = function () {
    V.on = !V.on; localStorage.setItem('hrVoice', V.on ? 'on' : 'off');
    if (!V.on) V.stop();
    return V.on;
  };
  window.HRVoice = V;
})();
