# Translation brief: 東吳大學人事室 FAQ chatbot

Source: `data/i18n/src/<CAT>.json`, a list of items `{id, q, alts, keywords, a, contact}` in Traditional Chinese (Taiwan).
These are answers from Soochow University's Office of Personnel (人事室) to faculty and staff about HR rules.

Write `data/i18n/<LANG>/<CAT>.json`: a JSON object keyed by id:
`{"A01": {"q": "...", "alts": ["..."], "keywords": ["..."], "a": "...", "contact": "..."}, ...}`
Every id in the source must appear. Valid UTF-8 JSON (check with `python3 -c "import json;json.load(open(PATH))"`).
Write the file in several chunks if large (e.g., build it with a short Python script that you append to), never truncate.

## Rules
- Faithful, complete translation. Keep every number, day count, date, percentage, article number and condition exactly. Do not add advice or facts.
- Keep the structure of `a`: line breaks, numbered lists `1. 2. 3.`.
- Register: professional, polite HR office voice (English: plain and clear; Japanese: です・ます調; Korean: 합니다체).
- Regulation names: translate, then put the original Chinese name in full-width parentheses the first time it appears in an answer, e.g. "Faculty Leave Regulations (東吳大學教師請假辦法), Article 2". In Japanese/Korean likewise: 「教員休暇規則（東吳大學教師請假辦法）第2条」 / "교원 휴가 규정(東吳大學教師請假辦法) 제2조".
- The final lines `依據：…` become `Basis:` / `根拠：` / `근거:`; `承辦窗口：` / `如有疑問，請洽…` become `Contact:` / `担当窓口：` / `담당 창구:`.
- Person names stay in Chinese characters; add romanization is NOT needed. Titles: 組長 Section Chief / 組長 / 팀장; 專員 Specialist / 専門員 / 전문원; 組員 Officer / 職員 / 직원; 主任 Director / 主任 / 주임(실장). Extension 分機5041 → ext. 5041 / 内線5041 / 내선 5041.
- `alts` and `keywords`: translate into natural ways a person would ask or search in that language (you may add 1 or 2 extra natural phrasings to alts). Keep keywords short.
- Taiwan-specific terms (use consistently):
  - 人事室 Office of Personnel / 人事室 / 인사실
  - 教評會（教師評審委員會） Faculty Evaluation Committee / 教員評価委員会 / 교원평가위원회
  - 專任教師 full-time faculty / 専任教員 / 전임교원; 兼任教師 adjunct faculty / 非常勤教員 / 겸임교원
  - 職員 staff / 職員 / 직원; 約用人員 contract staff / 契約職員 / 계약직 직원; 計畫人員 project staff / プロジェクト職員 / 프로젝트 인력; 工讀生 student worker / 学生アルバイト / 근로장학생
  - 留職停薪 leave without pay / 休職（無給） / 무급휴직; 留職帶薪 paid leave of absence / 有給休職 / 유급휴직
  - 休假（教師學術休假） sabbatical / サバティカル / 연구년; 年度休假 annual leave / 年次休暇 / 연차휴가
  - 升等 promotion / 昇任 / 승진; 評鑑 evaluation / 評価 / 평가; 超鐘點 overtime teaching hours / 超過授業時間 / 초과 강의시수; 鐘點費 hourly teaching pay / 授業手当 / 강의료
  - 勞保 Labor Insurance / 労働保険 / 노동보험; 健保 National Health Insurance / 全民健康保険 / 국민건강보험; 勞退 Labor Pension / 労働退職金 / 노동퇴직금; 私校退撫 private school teachers' and staff's retirement fund / 私立学校教職員退職金 / 사립학교 교직원 퇴직기금
  - 國科會 National Science and Technology Council (NSTC) / 国家科学及技術委員会（国科会） / 국가과학기술위원회(NSTC)
  - 性別平等工作法 Gender Equality in Employment Act / 性別平等工作法 / 성별평등근로법
  - 霸凌 bullying / いじめ・ハラスメント / 괴롭힘; 解聘、停聘、不續聘 dismissal, suspension, non-renewal / 解聘・停聘・不續聘（解職・停職・不再任用） / 해임·정직·재임용 거부
  - 學年 academic year; 學期 semester; 民國 years: convert 115年 → 2026 (115+1911) and write "2026 (ROC 115)" the first time in an answer.
- No em dashes, en dashes or arrows in output text (use commas or colons).

## French (LANG=fr)
- Register: formal administrative French, vouvoiement. "Basis:" → `Fondement :`; "Contact:" → `Contact :`; ext. → `poste 5041`.
- Regulation names: French translation, then the Chinese name in parentheses the first time, e.g. « Règlement sur les congés des enseignants (東吳大學教師請假辦法), article 2 ».
- Terms: 人事室 Service du personnel; 教評會 Comité d'évaluation des enseignants; 專任教師 enseignant titulaire à temps plein; 兼任教師 enseignant vacataire; 職員 personnel administratif; 約用人員 personnel contractuel; 計畫人員 personnel de projet; 工讀生 étudiant salarié; 留職停薪 congé sans solde; 休假（教師學術休假） congé sabbatique; 年度休假 congés annuels; 升等 promotion; 評鑑 évaluation; 超鐘點 heures d'enseignement supplémentaires; 鐘點費 rémunération horaire d'enseignement; 勞保 Assurance du travail; 健保 Assurance maladie nationale; 勞退 Pension du travail; 國科會 Conseil national de la science et de la technologie (NSTC); 性別平等工作法 Loi sur l'égalité des genres dans l'emploi; 霸凌 harcèlement; 組長 chef de section; 專員 chargé(e) de mission; 組員 agent.
- Use French typography (space before : ; ? !). No em/en dashes.
