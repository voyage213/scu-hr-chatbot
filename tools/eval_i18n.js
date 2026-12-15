// 多語檢索檢查：同一問題的中、英、日、韓問法應找到同一題問答。
// 用法：node tools/eval_i18n.js   （須先執行 python3 tools/build_i18n.py）
const path = require('path');
const { Engine } = require('../js/engine.js');
const base = require('../data/kb.json');
// 每題第 5 欄：可接受的問答 id（同一主題可能有數題都正確）
const SETS = [
  ['職員婚假幾天', 'How many days of marriage leave do staff get?', '職員の結婚休暇は何日ですか', '직원 결혼휴가는 며칠인가요', 'Combien de jours de congé de mariage pour le personnel administratif ?', 'B33'],
  ['職員年度休假天數', 'How many days of annual leave do staff have?', '職員の年次休暇の日数は', '직원 연차휴가 일수', 'Combien de jours de congés annuels pour le personnel administratif ?', 'B39 F14'],
  ['教師請病假規定', 'What are the sick leave rules for faculty?', '教員の病気休暇の規定', '교원 병가 규정', 'Quelles sont les règles de congé maladie des enseignants ?', 'B05 B18'],
  ['升等送件時間', 'When is the deadline to submit a promotion application?', '昇任の申請締切はいつですか', '승진 신청 마감은 언제인가요', 'Quelle est la date limite pour déposer une demande de promotion ?', 'A19'],
  ['教師評鑑免評條件', 'Who is exempt from faculty evaluation?', '教員評価が免除される条件', '교원평가 면제 조건', 'Qui est dispensé de évaluation des enseignants ?', 'A37'],
  ['鐘點費怎麼計算', 'How is hourly teaching pay calculated?', '授業手当はどう計算されますか', '강의료는 어떻게 계산하나요', 'Comment est calculée la rémunération horaire des enseignants ?', 'C23 C19'],
  ['退休何時申請', 'When should I apply for retirement?', '退職はいつ申請すればよいですか', '퇴직은 언제 신청해야 하나요', 'Quand faut-il demander sa retraite ?', 'C72'],
  ['留職停薪條件', 'What are the conditions for leave without pay?', '無給休職の条件', '무급휴직 조건', 'Quelles sont les conditions du congé sans solde ?', 'B60 C27'],
  ['工讀生勞健保', 'Do student workers get labor and health insurance?', '学生アルバイトの労働保険と健康保険', '근로장학생 노동보험 건강보험', 'Les étudiants salariés ont-ils une assurance du travail et une assurance maladie ?', 'D57 C61'],
  ['計畫人員發薪日', 'When are project staff paid?', 'プロジェクト職員の給料日はいつですか', '프로젝트 인력 급여일은 언제인가요', 'Quand le personnel de projet est-il payé ?', 'D49'],
  ['教師休假（學術休假）資格', 'Who is eligible for a sabbatical?', 'サバティカルの資格', '연구년 자격', 'Qui peut bénéficier du congé sabbatique ?', 'B50'],
  ['眷屬健保加保', 'How do I add a family member to my health insurance?', '家族を健康保険に加入させるには', '가족을 건강보험에 가입시키려면', 'Comment inscrire un membre de ma famille à la assurance maladie ?', 'C57 C58'],
  ['職場霸凌申訴', 'How do I report workplace bullying?', '職場のいじめを申し立てるには', '직장 내 괴롭힘 신고 방법', 'Comment signaler un harcèlement au travail ?', 'E30 E31 E32 E34 E35'],
  ['產假幾天', 'How long is maternity leave?', '出産休暇は何日ですか', '출산휴가는 며칠인가요', 'Combien dure le congé de maternité ?', 'B09 B34'],
];
function eng(lang) {
  if (lang === 'zh') return new Engine(base, 'zh');
  const ov = require(path.join('..', 'data', 'i18n', 'kb_' + lang + '.json'));
  const kb = JSON.parse(JSON.stringify(base));
  kb.qa = kb.qa.filter(x => ov.qa[x.id]).map(x => Object.assign({}, x, ov.qa[x.id], { zq: x.q + ' ' + (x.alts || []).join(' ') }));
  return new Engine(kb, lang);
}
const E = { zh: eng('zh'), en: eng('en'), ja: eng('ja'), ko: eng('ko'), fr: eng('fr') };
const id = (r) => r.type === 'qa' ? r.item.id : r.type + ':' + ((r.related[0] || {}).id || '-');
let ok = 0, tot = 0;
for (const s of SETS) {
  const want = s[5].split(' ');
  const got = ['zh', 'en', 'ja', 'ko', 'fr'].map((l, i) => id(E[l].ask(s[i])));
  got.forEach(g => { tot++; if (want.includes(g)) ok++; });
  console.log((got.every(g => want.includes(g)) ? 'OK  ' : 'DIFF') + ' ' + s[5].padEnd(14) + got.map(g => (want.includes(g) ? ' ' : '*') + g.padEnd(12)).join('') + s[0]);
}
console.log('match', ok + '/' + tot);
