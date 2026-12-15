/* 介面多語：中文（zh）、English（en）、日本語（ja）、한국어（ko）。
 * 頁首與分頁一律中文＋另一語對照（中文版對照英文）；內容區依所選語言顯示。 */
(function () {
  'use strict';
  const LANGS = ['zh', 'en', 'ja', 'ko', 'fr'];
  const url = new URLSearchParams(location.search).get('lang');
  let lang = LANGS.includes(url) ? url : (localStorage.getItem('hrLang') || 'zh');
  if (!LANGS.includes(lang)) lang = 'zh';
  localStorage.setItem('hrLang', lang);

  const S = {
    zh: {
      htmlLang: 'zh-Hant-TW', speech: 'zh-TW',
      brand_t: '東吳大學人事室', brand_s: '人事諮詢小幫手 Aya & Ori',
      tab_chat: '線上諮詢', tab_faq: '常見問題', tab_laws: '法規總覽', tab_staff: '承辦窗口',
      music_on: '🎵 音樂開', music_off: '🎵 音樂關', voice_on: '🔊 語音開', voice_off: '🔇 語音關',
      credit: '校園照片來源', aya_role: '人事室專員', ori_role: '法規助理',
      eyebrow: '東吳大學人事室　線上諮詢', h1: '您好，有什麼人事問題想問 Aya？',
      lede: '請假休假、聘任升等、教師評鑑、薪資鐘點、保險退休、計畫人員與工讀生。<br>依本校現行法規回答，並附上條文出處。',
      ph: '請輸入您的問題', ph_rec: '請說出您的問題…', send: '送出', mic: '用說的提問', mic_stop: '停止錄音', mic_tip: '按一下開始說話，再按一下結束',
      disclaimer: '本系統依東吳大學人事室公開法規與常見問答自動回覆，僅供參考；個案適用仍以人事室承辦人認定及最新公告法規為準。資料更新：',
      faq_search: '搜尋常見問題，例如：婚假、升等、鐘點費', law_search: '搜尋法規名稱或條文關鍵字',
      staff_intro: '人事室位於雙溪校區。主任室分機 5041；校總機 (02)2881-9471。',
      you: '您', aya_who: 'Aya｜人事室專員', ori_who: 'Ori｜法規助理', spk: '朗讀這段', spk_stop: '停止朗讀',
      ayaIntro: '您好！我是東吳大學人事室專員 Aya，有任何人事問題都可以問我。', oriIntro: '我是 Ori，負責幫您翻出法規條文！',
      ayaHello: '您好！我是人事室專員 Aya，有任何人事問題都可以問我。', ayaBubble: '您好，我是人事室的 Aya。有人事問題都可以問我。',
      searching: '翻法規中…', llm: '我依相關條文整理如下。', explain: '這題我來說明！', foundSome: '我找到幾條相關規定。',
      needStaff: '這題我需要請承辦同仁協助…', found: '找到了！',
      artsIntro: '這個問題我在現行法規中找到以下最相關的條文，請您參考。若涉及個別情形（年資、身分、期間計算等），建議再與承辦同仁確認，以免適用有誤。',
      none: (p, e) => '不好意思，這個問題在目前收錄的人事法規與常見問答中，我找不到足以作答的明確規定。為避免提供不正確的資訊，建議您換個說法再問一次（例如寫出身分與事項：「職員 婚假 天數」），或直接洽詢人事室：校總機 ' + p + '，主任室分機 ' + e + '；各業務承辦人請見上方「承辦窗口」。',
      office: (e) => '人事室（分機 ' + e + '）', contact: '承辦窗口：', related: '您可能也想問：',
      citeQa: '條文在這裡，點一下就能看全文！', citeArts: '完整條文請點這裡：', citeLlm: '我找到的參考條文：', artsZhNote: '',
      micNo: '這個瀏覽器不支援語音輸入，請改用 Chrome、Edge 或 Safari，或直接打字提問。', micListen: '請說，我在聽！',
      micDenied: '需要允許使用麥克風，才能用說的提問喔。', micNoSpeech: '沒有聽到聲音，請再按一次麥克風試試。',
      unit: '承辦：', updated: '最後修訂：', openOrig: '開啟官方原文', credTitle: '校園照片來源',
      credMeta: '以下照片取自 Wikimedia Commons，依原授權條款使用（未修改內容，僅縮小尺寸）。',
      credLine: (n, a, l) => n + '：作者 ' + a + '，授權 ' + l + '，', credFile: '原始檔案',
      credNames: { P01: '外雙溪校區全景', P02: '外雙溪校區（至善路望去）', P07: '綜合大樓', P08: '外雙溪校區校門', P09: '城中校區校門', P13: '鑄秋大樓' },
      sayLaws: '全部法規都在這裡，可以搜尋條文喔！', sayFaq: '大家最常問的問題都整理在這裡！', sayStaff: '依業務找對承辦人，處理最快！',
      cats: { A: '聘任・升等・評鑑', B: '請假・休假・出勤・留停', C: '薪資・鐘點・福利・保險・退休', D: '職員・計畫人員・工讀生', E: '遴選・申訴・霸凌與獎懲', F: '人事室公告問答' },
      all: '全部', askBtn: '請 Aya 在對話中說明 ›', faqEmpty: '找不到符合的常見問題，請改用「線上諮詢」直接提問。',
      official: (d) => '（人事室網站問答，刊登日期 ' + d + '）', ext: '分機 ',
      welcome: (n) => '您好，我是東吳大學人事室的 Aya，很高興為您服務。\n我熟悉本校 ' + n + ' 部人事相關法規、教師手冊與人事室常見問答，可以回答請假、休假、聘任升等、教師評鑑、薪資鐘點、保險退休、計畫人員與工讀生等問題。\n請直接輸入您的問題，或點下方常見主題。',
      loadFail: '資料載入失敗，請重新整理頁面。', lawsNote: ''
    },
    en: {
      htmlLang: 'en', speech: 'en-US',
      brand_t: 'Soochow University Office of Personnel', brand_s: 'HR Help Desk Aya & Ori',
      tab_chat: 'Ask Online', tab_faq: 'FAQ', tab_laws: 'Regulations', tab_staff: 'Contacts',
      music_on: '🎵 Music on', music_off: '🎵 Music off', voice_on: '🔊 Voice on', voice_off: '🔇 Voice off',
      credit: 'Photo credits', aya_role: 'HR Specialist', ori_role: 'Regulations Assistant',
      eyebrow: 'Soochow University Office of Personnel　Online Help', h1: 'Hello! What HR question can Aya help you with?',
      lede: 'Leave, appointment and promotion, faculty evaluation, pay and teaching hours, insurance and retirement, project staff and student workers.<br>Answers follow the university\'s current regulations, with the source articles.',
      ph: 'Type your question', ph_rec: 'Please say your question…', send: 'Send', mic: 'Ask by voice', mic_stop: 'Stop recording', mic_tip: 'Click to start speaking, click again to stop',
      disclaimer: 'Answers are generated automatically from the Office of Personnel\'s public regulations and FAQ, translated from Chinese, for reference only. The Chinese regulations and the decision of the Office of Personnel prevail. Updated: ',
      faq_search: 'Search the FAQ, e.g. marriage leave, promotion, teaching pay', law_search: 'Search regulation names or article text (Chinese)',
      staff_intro: 'The Office of Personnel is on the Waishuangxi Campus. Director\'s office ext. 5041; main switchboard +886-2-2881-9471.',
      you: 'You', aya_who: 'Aya | HR Specialist', ori_who: 'Ori | Regulations Assistant', spk: 'Read aloud', spk_stop: 'Stop reading',
      ayaIntro: 'Hello! I\'m Aya, a specialist at the Soochow University Office of Personnel. Ask me any HR question.', oriIntro: 'I\'m Ori. I find the regulation articles for you!',
      ayaHello: 'Hello! I\'m Aya from the Office of Personnel. Ask me any HR question.', ayaBubble: 'Hello, I\'m Aya from the Office of Personnel. Ask me any HR question.',
      searching: 'Checking the regulations…', llm: 'Here is a summary based on the relevant articles.', explain: 'Let me explain!', foundSome: 'I found some related rules.',
      needStaff: 'I\'ll need a colleague to help with this one…', found: 'Found it!',
      artsIntro: 'I found the following articles in the current regulations that are most relevant to your question (original Chinese text). If your case involves individual circumstances such as years of service, status or period calculation, please confirm with the staff in charge.',
      none: (p, e) => 'Sorry, I could not find a clear rule for this question in the regulations and FAQ I know. To avoid giving you incorrect information, please try asking in another way (for example, your status and the matter: "staff marriage leave days"), or contact the Office of Personnel directly: switchboard ' + p + ', director\'s office ext. ' + e + '. See "Contacts" above for the staff in charge of each area.',
      office: (e) => 'Office of Personnel (ext. ' + e + ')', contact: 'Contact: ', related: 'You may also want to ask:',
      citeQa: 'Here are the articles. Click to read the full text (Chinese).', citeArts: 'Full text here (Chinese):', citeLlm: 'Reference articles I found:', artsZhNote: '',
      micNo: 'This browser does not support voice input. Please use Chrome, Edge or Safari, or type your question.', micListen: 'Go ahead, I\'m listening!',
      micDenied: 'Please allow microphone access to ask by voice.', micNoSpeech: 'I didn\'t hear anything. Please click the microphone and try again.',
      unit: 'Unit: ', updated: 'Last amended: ', openOrig: 'Open official text', credTitle: 'Campus photo credits',
      credMeta: 'Photos from Wikimedia Commons, used under their original licenses (unaltered, only resized).',
      credLine: (n, a, l) => n + ': by ' + a + ', ' + l + ', ', credFile: 'source file',
      credNames: { P01: 'Waishuangxi Campus panorama', P02: 'Waishuangxi Campus from Zhishan Road', P07: 'Integrated Building', P08: 'Waishuangxi Campus gate', P09: 'Downtown Campus gate', P13: 'Chu-Chiu Building' },
      sayLaws: 'All the regulations are here. You can search the articles!', sayFaq: 'The most common questions are collected here!', sayStaff: 'Find the right person by task for the fastest help!',
      cats: { A: 'Appointment, Promotion, Evaluation', B: 'Leave, Attendance, Leave without Pay', C: 'Pay, Teaching Hours, Benefits, Insurance, Retirement', D: 'Staff, Project Staff, Student Workers', E: 'Selection, Grievances, Bullying, Rewards and Discipline', F: 'Office of Personnel Notices' },
      all: 'All', askBtn: 'Ask Aya to explain in the chat ›', faqEmpty: 'No matching FAQ. Please ask directly in "Ask Online".',
      official: (d) => '(Office of Personnel website FAQ, posted ' + d + ')', ext: 'ext. ',
      welcome: (n) => 'Hello, I\'m Aya from the Soochow University Office of Personnel. I\'m happy to help.\nI know the university\'s ' + n + ' HR regulations, the Faculty Handbook and the Office of Personnel FAQ, and can answer questions on leave, appointment and promotion, faculty evaluation, pay and teaching hours, insurance and retirement, project staff and student workers.\nType your question, or pick a topic below.',
      loadFail: 'Failed to load data. Please reload the page.', lawsNote: 'Regulation names are translated for reference; the full texts are available in Chinese only.'
    },
    ja: {
      htmlLang: 'ja', speech: 'ja-JP',
      brand_t: '東呉大学 人事室', brand_s: '人事相談アシスタント Aya & Ori',
      tab_chat: 'オンライン相談', tab_faq: 'よくある質問', tab_laws: '規程一覧', tab_staff: '担当窓口',
      music_on: '🎵 音楽オン', music_off: '🎵 音楽オフ', voice_on: '🔊 音声オン', voice_off: '🔇 音声オフ',
      credit: '写真クレジット', aya_role: '人事室専門員', ori_role: '規程アシスタント',
      eyebrow: '東呉大学人事室　オンライン相談', h1: 'こんにちは。人事のご質問を Aya にどうぞ。',
      lede: '休暇、任用・昇任、教員評価、給与・授業時間、保険・退職、プロジェクト職員・学生アルバイトなど。<br>本学の現行規程に基づき、条文の出典を添えてお答えします。',
      ph: 'ご質問を入力してください', ph_rec: 'ご質問をお話しください…', send: '送信', mic: '音声で質問', mic_stop: '録音を停止', mic_tip: 'クリックで話し始め、もう一度クリックで終了',
      disclaimer: '本システムは東呉大学人事室の公開規程とよくある質問（中国語原文の翻訳）に基づいて自動回答するもので、参考情報です。個別の適用は中国語の規程原文と人事室担当者の判断が優先されます。更新：',
      faq_search: 'よくある質問を検索（例：結婚休暇、昇任、授業手当）', law_search: '規程名または条文のキーワードで検索（中国語）',
      staff_intro: '人事室は外双渓キャンパスにあります。主任室 内線5041、大学代表 +886-2-2881-9471。',
      you: 'あなた', aya_who: 'Aya｜人事室専門員', ori_who: 'Ori｜規程アシスタント', spk: '読み上げ', spk_stop: '読み上げ停止',
      ayaIntro: 'こんにちは！東呉大学人事室の専門員 Aya です。人事のことなら何でもお尋ねください。', oriIntro: 'Ori です。規程の条文を探すのが担当です！',
      ayaHello: 'こんにちは！人事室の Aya です。人事のことなら何でもどうぞ。', ayaBubble: 'こんにちは、人事室の Aya です。人事のご質問をどうぞ。',
      searching: '規程を確認中…', llm: '関連条文をもとに整理しました。', explain: 'ご説明しますね！', foundSome: '関連する規定が見つかりました。',
      needStaff: 'この件は担当者の確認が必要です…', found: '見つかりました！',
      artsIntro: 'ご質問に最も関連する現行規程の条文は以下のとおりです（中国語原文）。勤続年数、身分、期間の計算など個別の事情がある場合は、担当者にご確認ください。',
      none: (p, e) => '申し訳ありません。収録している人事規程とよくある質問の中に、このご質問に明確に答えられる規定が見つかりませんでした。誤った情報をお伝えしないよう、表現を変えて再度ご質問いただくか（例：「職員 結婚休暇 日数」）、人事室へ直接お問い合わせください。大学代表 ' + p + '、主任室 内線' + e + '。各業務の担当者は上の「担当窓口」をご覧ください。',
      office: (e) => '人事室（内線' + e + '）', contact: '担当窓口：', related: 'こちらの質問もどうぞ：',
      citeQa: '条文はこちら。クリックで全文（中国語）を表示します！', citeArts: '全文はこちら（中国語）：', citeLlm: '参考にした条文：', artsZhNote: '',
      micNo: 'このブラウザは音声入力に対応していません。Chrome、Edge、Safari をお使いいただくか、文字で入力してください。', micListen: 'どうぞ、お聞きしています！',
      micDenied: '音声で質問するにはマイクの使用を許可してください。', micNoSpeech: '音声が聞き取れませんでした。もう一度マイクを押してください。',
      unit: '担当：', updated: '最終改正：', openOrig: '公式原文を開く', credTitle: 'キャンパス写真のクレジット',
      credMeta: '以下の写真は Wikimedia Commons から、元のライセンスに従って使用しています（内容は無加工、縮小のみ）。',
      credLine: (n, a, l) => n + '：撮影 ' + a + '、ライセンス ' + l + '、', credFile: '元ファイル',
      credNames: { P01: '外双渓キャンパス全景', P02: '外双渓キャンパス（至善路から）', P07: '総合ビル', P08: '外双渓キャンパス正門', P09: '城中キャンパス正門', P13: '鋳秋ビル' },
      sayLaws: 'すべての規程はここにあります。条文も検索できます！', sayFaq: 'よくある質問をまとめました！', sayStaff: '業務ごとの担当者に聞くのが一番早いです！',
      cats: { A: '任用・昇任・評価', B: '休暇・勤怠・休職', C: '給与・授業時間・福利・保険・退職', D: '職員・プロジェクト職員・学生アルバイト', E: '選任・申立て・いじめと賞罰', F: '人事室からのお知らせ' },
      all: 'すべて', askBtn: 'Aya に会話で説明してもらう ›', faqEmpty: '該当する質問がありません。「オンライン相談」で直接ご質問ください。',
      official: (d) => '（人事室ウェブサイトのQ&A、掲載日 ' + d + '）', ext: '内線',
      welcome: (n) => 'こんにちは、東呉大学人事室の Aya です。どうぞよろしくお願いします。\n本学の人事関連規程 ' + n + ' 件、教員ハンドブック、人事室のよくある質問をもとに、休暇、任用・昇任、教員評価、給与・授業時間、保険・退職、プロジェクト職員・学生アルバイトなどのご質問にお答えします。\nご質問を入力するか、下のテーマを選んでください。',
      loadFail: 'データを読み込めませんでした。ページを再読み込みしてください。', lawsNote: '規程名は参考訳です。全文は中国語のみです。'
    },
    ko: {
      htmlLang: 'ko', speech: 'ko-KR',
      brand_t: '동오대학교 인사실', brand_s: '인사 상담 도우미 Aya & Ori',
      tab_chat: '온라인 상담', tab_faq: '자주 묻는 질문', tab_laws: '규정 목록', tab_staff: '담당 창구',
      music_on: '🎵 음악 켜짐', music_off: '🎵 음악 꺼짐', voice_on: '🔊 음성 켜짐', voice_off: '🔇 음성 꺼짐',
      credit: '사진 출처', aya_role: '인사실 전문원', ori_role: '규정 도우미',
      eyebrow: '동오대학교 인사실　온라인 상담', h1: '안녕하세요! Aya에게 인사 관련 질문을 해 주세요.',
      lede: '휴가, 임용·승진, 교원평가, 급여·강의시수, 보험·퇴직, 프로젝트 인력·근로장학생 등.<br>본교 현행 규정에 따라 조문 출처와 함께 답변합니다.',
      ph: '질문을 입력해 주세요', ph_rec: '질문을 말씀해 주세요…', send: '보내기', mic: '음성으로 질문', mic_stop: '녹음 중지', mic_tip: '클릭하면 말하기 시작, 다시 클릭하면 종료',
      disclaimer: '본 시스템은 동오대학교 인사실의 공개 규정과 자주 묻는 질문(중국어 원문 번역)을 바탕으로 자동 답변하며 참고용입니다. 개별 적용은 중국어 규정 원문과 인사실 담당자의 판단이 우선합니다. 업데이트: ',
      faq_search: '자주 묻는 질문 검색 (예: 결혼휴가, 승진, 강의료)', law_search: '규정 이름 또는 조문 키워드 검색 (중국어)',
      staff_intro: '인사실은 외쌍계 캠퍼스에 있습니다. 실장실 내선 5041, 대표번호 +886-2-2881-9471.',
      you: '나', aya_who: 'Aya | 인사실 전문원', ori_who: 'Ori | 규정 도우미', spk: '읽어 주기', spk_stop: '읽기 중지',
      ayaIntro: '안녕하세요! 동오대학교 인사실 전문원 Aya입니다. 인사 관련 질문은 무엇이든 물어보세요.', oriIntro: '저는 Ori예요. 규정 조문을 찾아 드려요!',
      ayaHello: '안녕하세요! 인사실 Aya입니다. 인사 관련 질문은 무엇이든 물어보세요.', ayaBubble: '안녕하세요, 인사실 Aya입니다. 인사 관련 질문을 해 주세요.',
      searching: '규정을 찾는 중…', llm: '관련 조문을 바탕으로 정리했습니다.', explain: '제가 설명해 드릴게요!', foundSome: '관련 규정을 찾았습니다.',
      needStaff: '이 질문은 담당 직원의 도움이 필요합니다…', found: '찾았어요!',
      artsIntro: '질문과 가장 관련 있는 현행 규정 조문은 다음과 같습니다(중국어 원문). 근속연수, 신분, 기간 계산 등 개별 사정이 있는 경우 담당 직원에게 확인해 주세요.',
      none: (p, e) => '죄송합니다. 수록된 인사 규정과 자주 묻는 질문에서 이 질문에 답할 수 있는 명확한 규정을 찾지 못했습니다. 부정확한 정보를 드리지 않도록 다른 표현으로 다시 질문해 주시거나(예: "직원 결혼휴가 일수"), 인사실로 직접 문의해 주세요. 대표번호 ' + p + ', 실장실 내선 ' + e + '. 업무별 담당자는 위의 "담당 창구"를 참고해 주세요.',
      office: (e) => '인사실 (내선 ' + e + ')', contact: '담당 창구: ', related: '이런 질문도 있어요:',
      citeQa: '조문은 여기 있어요. 클릭하면 전문(중국어)을 볼 수 있어요!', citeArts: '전문 보기 (중국어):', citeLlm: '참고한 조문:', artsZhNote: '',
      micNo: '이 브라우저는 음성 입력을 지원하지 않습니다. Chrome, Edge, Safari를 사용하시거나 직접 입력해 주세요.', micListen: '말씀하세요, 듣고 있어요!',
      micDenied: '음성으로 질문하려면 마이크 사용을 허용해 주세요.', micNoSpeech: '소리가 들리지 않았어요. 마이크를 다시 눌러 주세요.',
      unit: '담당: ', updated: '최종 개정: ', openOrig: '공식 원문 열기', credTitle: '캠퍼스 사진 출처',
      credMeta: '아래 사진은 Wikimedia Commons에서 원래 라이선스에 따라 사용했습니다(내용 수정 없음, 크기만 축소).',
      credLine: (n, a, l) => n + ': 촬영 ' + a + ', 라이선스 ' + l + ', ', credFile: '원본 파일',
      credNames: { P01: '외쌍계 캠퍼스 전경', P02: '외쌍계 캠퍼스(지선로에서)', P07: '종합관', P08: '외쌍계 캠퍼스 정문', P09: '성중 캠퍼스 정문', P13: '주추관' },
      sayLaws: '모든 규정이 여기 있어요. 조문도 검색할 수 있어요!', sayFaq: '자주 묻는 질문을 모아 두었어요!', sayStaff: '업무별 담당자를 찾으면 가장 빨라요!',
      cats: { A: '임용·승진·평가', B: '휴가·근태·무급휴직', C: '급여·강의시수·복지·보험·퇴직', D: '직원·프로젝트 인력·근로장학생', E: '선임·고충 신청·괴롭힘과 상벌', F: '인사실 공지 Q&A' },
      all: '전체', askBtn: 'Aya에게 대화로 설명 듣기 ›', faqEmpty: '해당하는 질문이 없습니다. "온라인 상담"에서 직접 질문해 주세요.',
      official: (d) => '(인사실 웹사이트 Q&A, 게시일 ' + d + ')', ext: '내선 ',
      welcome: (n) => '안녕하세요, 동오대학교 인사실 Aya입니다. 만나서 반갑습니다.\n본교 인사 관련 규정 ' + n + '건, 교원 핸드북, 인사실 자주 묻는 질문을 바탕으로 휴가, 임용·승진, 교원평가, 급여·강의시수, 보험·퇴직, 프로젝트 인력·근로장학생 등의 질문에 답해 드립니다.\n질문을 입력하시거나 아래 주제를 눌러 주세요.',
      loadFail: '데이터를 불러오지 못했습니다. 페이지를 새로 고쳐 주세요.', lawsNote: '규정 이름은 참고 번역이며, 전문은 중국어로만 제공됩니다.'
    },
    fr: {
      htmlLang: 'fr', speech: 'fr-FR',
      brand_t: 'Service du personnel, Université Soochow', brand_s: 'Assistance RH Aya & Ori',
      tab_chat: 'Poser une question', tab_faq: 'FAQ', tab_laws: 'Règlements', tab_staff: 'Contacts',
      music_on: '🎵 Musique activée', music_off: '🎵 Musique coupée', voice_on: '🔊 Voix activée', voice_off: '🔇 Voix coupée',
      credit: 'Crédits photo', aya_role: 'Chargée de mission RH', ori_role: 'Assistant réglementaire',
      eyebrow: 'Service du personnel, Université Soochow　Assistance en ligne', h1: 'Bonjour ! Quelle question RH souhaitez-vous poser à Aya ?',
      lede: 'Congés, recrutement et promotion, évaluation des enseignants, rémunération et heures d\'enseignement, assurances et retraite, personnel de projet et étudiants salariés.<br>Les réponses suivent les règlements en vigueur de l\'université et citent les articles sources.',
      ph: 'Saisissez votre question', ph_rec: 'Dites votre question…', send: 'Envoyer', mic: 'Poser une question à voix haute', mic_stop: 'Arrêter l\'enregistrement', mic_tip: 'Cliquez pour parler, puis cliquez de nouveau pour terminer',
      disclaimer: 'Les réponses sont générées automatiquement à partir des règlements publics et de la FAQ du Service du personnel, traduits du chinois, à titre indicatif. Les textes chinois et l\'avis du Service du personnel font foi. Mise à jour : ',
      faq_search: 'Rechercher dans la FAQ, p. ex. congé de mariage, promotion, rémunération horaire', law_search: 'Rechercher un règlement ou un article (en chinois)',
      staff_intro: 'Le Service du personnel se trouve sur le campus de Waishuangxi. Bureau du directeur : poste 5041 ; standard : +886-2-2881-9471.',
      you: 'Vous', aya_who: 'Aya | Chargée de mission RH', ori_who: 'Ori | Assistant réglementaire', spk: 'Lire à voix haute', spk_stop: 'Arrêter la lecture',
      ayaIntro: 'Bonjour ! Je suis Aya, chargée de mission au Service du personnel de l\'Université Soochow. Posez-moi toutes vos questions sur le personnel.', oriIntro: 'Moi, c\'est Ori. Je retrouve les articles des règlements pour vous !',
      ayaHello: 'Bonjour ! Je suis Aya, du Service du personnel. Posez-moi vos questions RH.', ayaBubble: 'Bonjour, je suis Aya, du Service du personnel. Posez-moi vos questions RH.',
      searching: 'Je consulte les règlements…', llm: 'Voici une synthèse fondée sur les articles pertinents.', explain: 'Je vous explique !', foundSome: 'J\'ai trouvé quelques règles pertinentes.',
      needStaff: 'Pour cette question, j\'ai besoin de l\'aide d\'un collègue…', found: 'Trouvé !',
      artsIntro: 'Voici les articles des règlements en vigueur les plus pertinents pour votre question (texte original en chinois). Si votre situation présente des particularités (ancienneté, statut, calcul des délais), veuillez vérifier auprès de l\'agent compétent.',
      none: (p, e) => 'Désolée, je n\'ai pas trouvé de règle claire pour cette question dans les règlements et la FAQ dont je dispose. Pour éviter toute information inexacte, reformulez votre question (par exemple votre statut et l\'objet : « personnel administratif congé de mariage jours ») ou contactez directement le Service du personnel : standard ' + p + ', bureau du directeur poste ' + e + '. Consultez « Contacts » ci-dessus pour l\'agent responsable de chaque dossier.',
      office: (e) => 'Service du personnel (poste ' + e + ')', contact: 'Contact : ', related: 'Vous pourriez aussi demander :',
      citeQa: 'Voici les articles. Cliquez pour lire le texte intégral (en chinois) !', citeArts: 'Texte intégral ici (en chinois) :', citeLlm: 'Articles de référence :', artsZhNote: '',
      micNo: 'Ce navigateur ne prend pas en charge la saisie vocale. Utilisez Chrome, Edge ou Safari, ou saisissez votre question.', micListen: 'Allez-y, je vous écoute !',
      micDenied: 'Veuillez autoriser l\'accès au micro pour poser une question à voix haute.', micNoSpeech: 'Je n\'ai rien entendu. Cliquez de nouveau sur le micro.',
      unit: 'Service : ', updated: 'Dernière modification : ', openOrig: 'Ouvrir le texte officiel', credTitle: 'Crédits des photos du campus',
      credMeta: 'Photos issues de Wikimedia Commons, utilisées selon leur licence d\'origine (non modifiées, seulement redimensionnées).',
      credLine: (n, a, l) => n + ' : ' + a + ', ' + l + ', ', credFile: 'fichier source',
      credNames: { P01: 'Vue panoramique du campus de Waishuangxi', P02: 'Campus de Waishuangxi depuis la route Zhishan', P07: 'Bâtiment polyvalent', P08: 'Entrée du campus de Waishuangxi', P09: 'Entrée du campus du centre-ville', P13: 'Bâtiment Chu-Chiu' },
      sayLaws: 'Tous les règlements sont ici. Vous pouvez aussi chercher dans les articles !', sayFaq: 'Les questions les plus fréquentes sont rassemblées ici !', sayStaff: 'Adressez-vous à la bonne personne selon le dossier, c\'est le plus rapide !',
      cats: { A: 'Recrutement, promotion, évaluation', B: 'Congés, présence, congé sans solde', C: 'Rémunération, heures d\'enseignement, avantages, assurances, retraite', D: 'Personnel administratif, de projet, étudiants salariés', E: 'Nominations, recours, harcèlement, récompenses et sanctions', F: 'Avis du Service du personnel' },
      all: 'Tout', askBtn: 'Demander à Aya de l\'expliquer ›', faqEmpty: 'Aucune question correspondante. Posez directement votre question dans « Poser une question ».',
      official: (d) => '(FAQ du site du Service du personnel, publiée le ' + d + ')', ext: 'poste ',
      welcome: (n) => 'Bonjour, je suis Aya, du Service du personnel de l\'Université Soochow. Je suis ravie de vous aider.\nJe connais les ' + n + ' règlements RH de l\'université, le Guide des enseignants et la FAQ du Service du personnel, et je peux répondre à vos questions sur les congés, le recrutement et la promotion, l\'évaluation des enseignants, la rémunération et les heures d\'enseignement, les assurances et la retraite, le personnel de projet et les étudiants salariés.\nSaisissez votre question ou choisissez un thème ci-dessous.',
      loadFail: 'Échec du chargement des données. Veuillez recharger la page.', lawsNote: 'Les intitulés des règlements sont traduits à titre indicatif ; les textes intégraux sont disponibles en chinois uniquement.'
    }
  };
  // 頁首對照語：中文版對照英文，其他語言對照該語言
  const pair = lang === 'zh' ? 'en' : lang;
  const T = S[lang];
  function t(k, ...a) { const v = T[k] !== undefined ? T[k] : S.zh[k]; return typeof v === 'function' ? v(...a) : v; }
  function apply() {
    document.documentElement.lang = T.htmlLang;
    const P = S[pair], Z = S.zh;
    const bi = (k) => `<span class="bz">${Z[k]}</span><span class="bt">${P[k]}</span>`;
    document.querySelector('.brand-t').innerHTML = bi('brand_t');
    document.querySelector('.brand-s').textContent = lang === 'zh' ? Z.brand_s : T.brand_s;
    document.querySelectorAll('.tab').forEach(b => { b.innerHTML = bi('tab_' + b.dataset.view); });
    document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    if (lang === 'zh') return;
    const set = (sel, k, html) => { const el = document.querySelector(sel); if (el) el[html ? 'innerHTML' : 'textContent'] = t(k); };
    set('.hero .eyebrow', 'eyebrow'); set('.hero .lede', 'lede', true);
    const h1 = document.querySelector('.hero h1');
    h1.innerHTML = `${T.h1}<span class="h1-zh">${Z.h1}</span>`;
    set('#creditBtn', 'credit'); set('#ayaSay', 'ayaBubble'); set('#oriSay', 'oriIntro');
    document.querySelector('#aya .nameplate small').textContent = T.aya_role;
    document.querySelector('#ori .nameplate small').textContent = T.ori_role;
    const q = document.getElementById('q'); q.placeholder = T.ph; q.setAttribute('aria-label', T.ph);
    const mic = document.getElementById('mic'); mic.setAttribute('aria-label', T.mic); mic.title = T.mic_tip;
    set('#send', 'send');
    const d = document.querySelector('.disclaimer'); d.firstChild.textContent = T.disclaimer;
    document.getElementById('faqSearch').placeholder = T.faq_search;
    document.getElementById('lawSearch').placeholder = T.law_search;
    set('.staff-intro', 'staff_intro');
  }
  window.HRI18N = { lang, t, apply, LANGS };
})();
