/* 人事諮詢檢索引擎：中文二字詞 BM25 ＋ 同義詞擴充。瀏覽器與 Node 共用。 */
(function (root) {
  'use strict';

  // 口語詞 → 法規用語（查詢擴充）
  const SYN = {
    '特休': '休假', '年假': '休假 年度休假', '年休': '休假', '產假': '娩假 分娩', '生產': '娩假 分娩',
    '育嬰假': '育嬰留職停薪', '育嬰': '育嬰留職停薪', '陪產': '陪產檢及陪產假', '薪水': '薪資 薪給', '月薪': '薪資',
    '加薪': '晉薪 晉級', '調薪': '晉薪 敘薪', '起薪': '敘薪 起敘', '年終': '年終工作獎金', '年終獎金': '年終工作獎金',
    '主管加給': '主管職務加給', '鐘點': '鐘點費 授課鐘點', '超鐘點': '超支鐘點 鐘點費', '代課': '請人代課',
    '退休金': '退休 退撫儲金', '退休何時': '退休生效日', '何時退休': '退休生效日', '退撫': '退撫儲金 退休撫卹', '勞退': '勞工退休金', '資遣費': '資遣', '離職': '離職 資遣 離校',
    '辭職': '離職 辭職', '留停': '留職停薪', '停薪': '留職停薪', '進修': '在職進修 留職進修', '出國': '國外出差 留職講學',
    '出差費': '出差 支給標準', '差旅': '出差', '加班費': '加班', '補休': '加班 補休', '颱風': '颱風 天然災害 停止上班',
    '打卡': '簽到 出勤', '忘記打卡': '出勤異常 簽到', '遲到': '出勤 簽到', '升副教授': '升等 副教授', '升教授': '升等 教授',
    '送審': '升等 教師資格審查', '教評': '教師評審委員會 教評會', '評鑑': '教師評鑑', '免評鑑': '免接受教師評鑑',
    '休假研究': '教師休假', '學術休假': '教師休假', 'sabbatical': '教師休假', '兼課': '校外兼課 兼課', '兼職': '校外兼職',
    '工讀': '工讀生 學生助理', '工讀生': '工讀生 學生助理', '助理': '學生助理 計畫人員', '研究助理': '計畫人員',
    '專任助理': '專任計畫人員', 'ra': '計畫人員 研究助理', 'ta': '教學助理', '考績': '服務成績考核', '考核': '服務成績考核',
    '記功': '獎懲 記功', '記過': '獎懲 記過', '嘉獎': '獎懲 嘉獎', '申誡': '獎懲 申誡', '團保': '團體保險', '健檢': '健康檢查',
    '體檢': '體格檢查 健康檢查', '學費': '學費 子女就讀本校', '子女': '子女就讀本校', '喪假': '喪假', '奠儀': '喪葬補助',
    '過世': '喪葬補助 喪假', '結婚': '婚假', '生病': '病假', '住院': '病假', '月經': '生理假', '經痛': '生理假',
    '外籍': '外籍 聘僱許可', '外國人': '外籍 聘僱許可', '工作證': '聘僱許可', '在職證明': '服務證明 在職證明',
    '客座': '客座教授', '講座': '講座教授', '特聘': '特聘教授', '名譽教授': '名譽教授', '延退': '延長服務', '延長退休': '延長服務',
    '兼任老師': '兼任教師', '兼任教授': '兼任教師', '專案老師': '專案教師', '專技': '專業技術人員', '工友': '工友',
    '轉調': '職員轉調', '調單位': '職員轉調', '外語': '外語能力', '英檢': '外語能力', '教育訓練': '教育訓練 研習時數',
    '研習': '教育訓練 研習', '移交': '行政業務移交', '公保': '公教人員保險', '勞保': '勞工保險', '健保': '全民健康保險 健保',
    '眷屬': '眷屬 加保', '系主任': '學系主任遴選', '院長': '院長遴選', '彈性薪資': '績優教師彈性薪資', '教學獎': '教學獎勵',
    '員額': '員額編制', '續聘': '續聘 聘任', '不續聘': '不續聘 停聘 解聘', '解聘': '解聘 停聘 不續聘', '申訴': '申訴',
    '羞辱': '職場霸凌 不法侵害', '辱罵': '職場霸凌 不法侵害', '罵人': '職場霸凌 不法侵害', '欺負': '霸凌', '排擠': '霸凌 職場霸凌',
    '言語暴力': '職場霸凌 不法侵害', '恐嚇': '不法侵害 職場霸凌', '被打': '不法侵害 暴力', '主管霸凌': '職場霸凌', '職場霸凌': '職場霸凌 不法侵害',
    '找誰': '承辦 申訴 窗口', '申訴': '申訴 申訴評議委員會', '不服': '申訴 申復 再申訴', '被性騷擾': '性騷擾 申訴',
    '開除': '解聘 資遣 懲處', '炒魷魚': '解聘 資遣', '被資遣': '資遣', '懲處': '懲處 懲戒 獎懲',
    '性騷擾': '性騷擾 性別平等', '哺乳': '哺乳 哺集乳', '家庭照顧': '家庭照顧假', '身心調適': '身心調適假'
  };

  // 漢字、日文假名、韓文：皆以二字詞切分（英文以單字切分）
  const isCJK = (c) => /[\u3400-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/.test(c);

  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[臺]/g, '台')
      .replace(/[，。、；：？！「」『』（）()《》〈〉【】\[\]{}"'`~!@#$%^&*_+=|\\/<>,.?;:\-—–－\s]+/g, ' ')
      .trim();
  }

  function tokens(s) {
    s = norm(s);
    const out = [];
    let buf = '';
    const flushCJK = (str) => {
      if (str.length === 1) out.push(str);
      for (let i = 0; i < str.length - 1; i++) out.push(str.slice(i, i + 2));
    };
    let run = '';
    for (const ch of s) {
      if (isCJK(ch)) { if (buf) { out.push(buf); buf = ''; } run += ch; }
      else { if (run) { flushCJK(run); run = ''; } if (ch === ' ') { if (buf) { out.push(buf); buf = ''; } } else buf += ch; }
    }
    if (run) flushCJK(run);
    if (buf) out.push(buf);
    return out.map(stem).filter(t => t && !STOP.has(t));
  }
  // 英文簡易詞幹：leaves→leave、policies→policy
  function stem(t) {
    if (!/^[a-zà-ÿ]{4,}$/.test(t)) return t;
    const R = [[/ibilit(y|ies)$/, 'ib'], [/ible$/, 'ib'], [/abilit(y|ies)$/, 'ab'], [/able$/, 'ab'], [/ies$/, 'y'],
      [/ments?$/, ''], [/ations?$/, 'at'], [/ing$/, ''], [/ed$/, ''], [/(?<!s)s$/, '']];
    for (const [re, rep] of R) { if (re.test(t)) { const u = t.replace(re, rep); if (u.length >= 3) return u; } }
    return t;
  }
  const STOP = new Set(['請問', '問一', '一下', '我想', '想問', '如果', '是否', '可以', '要怎', '怎麼', '麼辦', '如何', '什麼', '甚麼',
    '哪些', '多少', '麼算', '麼樣', '麼做', '幾天', '的話', '嗎', '呢', '的', '了', '我', '是', '有', '在', '要', '請', '問', '本校', '東吳', '吳大', '大學', '學校',
    '老師', '同仁', '一個', '這個', '那個', '需要', '應該', '規定',
    // English
    'what', 'how', 'many', 'much', 'the', 'a', 'an', 'is', 'are', 'am', 'do', 'doe', 'does', 'can', 'could', 'i', 'my', 'me', 'of', 'for', 'to',
    'in', 'on', 'at', 'be', 'when', 'should', 'will', 'would', 'get', 'about', 'please', 'there', 'any', 'and', 'or', 'if', 'it', 'this', 'that',
    'with', 'which', 'who', 'where', 'have', 'has', 'need', 'want', 'know', 'long', 'often', 'take', 'soochow', 'university', 'rule', 'regulation',
    // Français
    'le', 'la', 'les', 'des', 'du', 'de', 'un', 'une', 'est', 'sont', 'que', 'qui', 'quoi', 'quel', 'quelle', 'quels', 'quelles',
    'combien', 'comment', 'pour', 'pas', 'je', 'mon', 'ma', 'mes', 'et', 'ou', 'au', 'aux', 'il', 'elle', 'peut', 'puis', 'dois', 'faut',
    'sur', 'par', 'avec', 'dans', 'ce', 'cette', 'ces', 'y', 'l', 'd', 'j', 'qu', 'n', 's', 'quand', 'faire', 'ai', 'avoir', 'être', 'université',
    // 日本語
    'です', 'ます', 'すか', 'くだ', 'ださ', 'さい', 'につ', 'つい', 'いて', 'どう', 'すれ', 'れば', 'でき', 'きま', 'たい', 'には', 'のは', 'ので',
    'でし', 'しょ', 'ょう', 'うか', 'とは', 'ませ', 'せん', 'なり', 'りま', 'あり', 'ある', 'いま', 'する', 'れま', 'よう',
    // 한국어
    '어떻', '떻게', '습니', '니다', '나요', '까요', '인가', '은가', '하나', '해야', '어요', '아요', '있나', '있습', '수있', '무엇', '얼마', '알려', '려주', '주세', '세요']);

  function expand(q, lang) {
    if (lang && lang !== 'zh') return q;
    let extra = '';
    const nq = norm(q);
    for (const k in SYN) if (nq.includes(k)) extra += ' ' + SYN[k];
    return q + ' ' + extra;
  }

  class BM25 {
    constructor(docs, k1 = 1.3, b = 0.6) { // docs: [{id, fields:[[text, weight]...]}]
      this.k1 = k1; this.b = b; this.docs = []; this.df = new Map(); let tot = 0;
      for (const d of docs) {
        const tf = new Map(); let len = 0;
        for (const [text, w] of d.fields) for (const t of tokens(text)) { tf.set(t, (tf.get(t) || 0) + w); len += w; }
        for (const t of tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
        this.docs.push({ id: d.id, tf, len }); tot += len;
      }
      this.N = this.docs.length; this.avg = tot / Math.max(1, this.N);
    }
    idf(t) { const n = this.df.get(t) || 0; return Math.log(1 + (this.N - n + 0.5) / (n + 0.5)); }
    search(q, topk = 8) {
      const qt = [...new Set(tokens(q))];
      const res = [];
      for (const d of this.docs) {
        let s = 0, hit = 0;
        for (const t of qt) {
          const f = d.tf.get(t); if (!f) continue; hit++;
          s += this.idf(t) * (f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + this.b * d.len / this.avg));
        }
        if (s > 0) res.push({ id: d.id, score: s, cover: hit / Math.max(1, qt.length) });
      }
      res.sort((a, b) => b.score - a.score);
      return res.slice(0, topk);
    }
  }

  function Engine(kb, lang) {
    this.kb = kb; this.lang = lang || 'zh';
    this.lawById = Object.fromEntries(kb.laws.map(l => [l.id, l]));
    this.qaIdx = new BM25(kb.qa.map((x, i) => ({
      id: i, fields: [[x.q, 4], [(x.alts || []).join(' '), 3.2], [(x.keywords || []).join(' '), 3], [x.a, 0.6], [x.zq || '', 2]]
    })));
    this.artIdx = new BM25(kb.articles.map((x, i) => ({
      id: i, fields: [[(this.lawById[x.law] || {}).name || '', 1.2], [x.q || x.art, 2], [x.text, 1]]
    })));
    // 每部法規最常見的承辦窗口
    const cnt = {};
    for (const x of kb.qa) for (const r of x.refs || []) {
      cnt[r.law] = cnt[r.law] || {}; cnt[r.law][x.contact] = (cnt[r.law][x.contact] || 0) + 1;
    }
    this.lawContact = {};
    for (const l in cnt) this.lawContact[l] = Object.entries(cnt[l]).sort((a, b) => b[1] - a[1])[0][0];
  }

  Engine.prototype.ask = function (question) {
    const q = expand(question, this.lang);
    const qset = new Set(tokens(q));
    const qa = this.qaIdx.search(q, 12).map(r => {
      const it = this.kb.qa[r.id];
      // 該問答本身的題目有多少被使用者的用詞涵蓋：避免一般問題落到特殊個案題
      const own = [...new Set(tokens(it.q))];
      const qc = own.length ? own.filter(t => qset.has(t)).length / own.length : 0;
      let s = r.score * (0.55 + 0.45 * Math.min(1, qc * 1.6));
      if (it.official) s *= 0.8;
      return Object.assign(r, { score: s });
    }).sort((a, b) => b.score - a.score).slice(0, 6);
    const art = this.artIdx.search(q, 6);
    const qlen = new Set(tokens(question)).size;
    const top = qa[0];
    // 信心：分數相對於查詢長度、與第二名的距離、涵蓋率
    const conf = top ? top.score / Math.max(2, Math.sqrt(qlen) * 3.2) * (0.5 + top.cover) : 0;
    const out = { question, conf, related: [], articles: [] };
    if (top && conf >= 0.9 && top.cover >= 0.34) {
      out.type = 'qa';
      out.item = this.kb.qa[top.id];
      out.related = qa.slice(1, 4).filter(r => r.score > top.score * 0.45).map(r => this.kb.qa[r.id]);
    } else if (art[0] && art[0].cover >= 0.3) {
      out.type = 'articles';
      out.articles = art.slice(0, 3).filter(r => r.score > art[0].score * 0.55).map(r => this.kb.articles[r.id]);
      out.related = qa.slice(0, 3).filter(r => r.cover >= 0.25).map(r => this.kb.qa[r.id]);
      const law = out.articles[0].law;
      out.contact = this.lawContact[law] || null;
    } else {
      out.type = 'none';
      out.related = qa.slice(0, 3).map(r => this.kb.qa[r.id]);
    }
    out.context = { qa: qa.slice(0, 4).map(r => this.kb.qa[r.id]), articles: art.slice(0, 5).map(r => this.kb.articles[r.id]) };
    return out;
  };

  Engine.prototype.findArticle = function (law, art) {
    const list = this.kb.articles.filter(x => x.law === law);
    const plain = norm(art).replace(/\s/g, '');
    if (!plain) return null;
    let a = list.find(x => x.art === art) || list.find(x => norm(x.art).replace(/\s/g, '') === plain);
    if (a) return a;
    // 「第三條、第四條」或「壹、二、授課時數」：取第一個條次或以二字詞重疊度比對
    const m = plain.match(/第[一二三四五六七八九十百0-9]+條(之[一二三四五六七八九十]+)?/);
    if (m) { a = list.find(x => x.art === m[0]); if (a) return a; }
    const qt = new Set(tokens(art));
    let best = null, bs = 0;
    for (const x of list) {
      const head = tokens((x.q || x.art) + ' ' + x.text.slice(0, 60));
      let s = 0; for (const t of new Set(head)) if (qt.has(t)) s++;
      if (s > bs) { bs = s; best = x; }
    }
    return bs >= 2 ? best : null;
  };

  const api = { Engine, tokens, expand, norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HREngine = api;
})(typeof self !== 'undefined' ? self : this);
