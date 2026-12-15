"""列出各語言已有的 ElevenLabs 固定台詞錄音，寫入 assets/voice/clips.json，並列出尚缺的台詞。
錄音檔放在 assets/voice/<lang>/<id>.mp3，模型 eleven_v4。
中文版 Aya＝Heidi（VxvaAVYtYEzvFuQlcvAc）。外語版 Aya 改用較高、明亮的年輕女聲（2026-12-15 決定），見 AYA_VOICE。
中文版 Ori＝Lulu（BT0SH7Hb8NRPpT5xbCgg）。外語版 Ori 用清楚的一般成年男聲，和 Aya 的女聲區隔（2026-12-15 決定，兒童聲音不清楚而不用），見 ORI_VOICE。
"""
AYA_VOICE = {
    'en': '7r0CYbZh4LPOmUL2MCq3',  # Delilah - Friendly and Articulate（年輕、明亮）
    'ja': 'JWhoY8XW7dzwCGnrU9bj',  # AOI - Friendly & Bright
    'ko': 'FhznnhFhq61uh1kbvfw1',  # Bee - Bright & Friendly
    'fr': 'Pipj99NMS7t8dQEzyxgB',  # Marion F.（年輕、自然親切）
}
ORI_VOICE = {
    'en': 'W93ubvztnBbrUnasPBDG',  # Danny - Calm, Clear & Helpful
    'ja': 'NAxeyUWAqw6FpqcuJJzW',  # Benny - Natural, Clear & Friendly
    'ko': 'jLnGWk1PQRsS7IvBnz8E',  # Kwan - Clear, Friendly Korean Narrator
    'fr': 'hWyyG713a4fPgzZWdbu5',  # Victor Doré - Support Agent & Narrator
}
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = os.path.join(ROOT, 'assets', 'voice')
LINES = {
    'en': {
        'a_greet': "Hello! I'm Aya, a specialist at the Soochow University Office of Personnel. Ask me any HR question.",
        'a_explain': 'Let me explain!', 'a_found': 'I found some related rules.',
        'a_none': "I'll need a colleague to help with this one.", 'a_staff': 'Find the right person by task for the fastest help!',
        'a_faq': 'The most common questions are collected here!', 'o_intro': "I'm Ori. I find the regulation articles for you!",
        'o_search': 'Checking the regulations...', 'o_found': 'Found it!', 'o_laws': 'All the regulations are here. You can search the articles!'},
    'ja': {
        'a_greet': 'こんにちは！東呉大学人事室の専門員、アヤです。人事のことなら何でもお尋ねください。',
        'a_explain': 'ご説明しますね！', 'a_found': '関連する規定が見つかりました。', 'a_none': 'この件は、担当者の確認が必要です。',
        'a_staff': '業務ごとの担当者に聞くのが、一番早いです！', 'a_faq': 'よくある質問をまとめました！',
        'o_intro': 'オリです。規程の条文を探すのが担当です！', 'o_search': '規程を確認中です…', 'o_found': '見つかりました！',
        'o_laws': 'すべての規程はここにあります。条文も検索できます！'},
    'ko': {
        'a_greet': '안녕하세요! 동오대학교 인사실 전문원 아야입니다. 인사 관련 질문은 무엇이든 물어보세요.',
        'a_explain': '제가 설명해 드릴게요!', 'a_found': '관련 규정을 찾았습니다.', 'a_none': '이 질문은 담당 직원의 도움이 필요합니다.',
        'a_staff': '업무별 담당자를 찾으면 가장 빨라요!', 'a_faq': '자주 묻는 질문을 모아 두었어요!',
        'o_intro': '저는 오리예요. 규정 조문을 찾아 드려요!', 'o_search': '규정을 찾는 중이에요…', 'o_found': '찾았어요!',
        'o_laws': '모든 규정이 여기 있어요. 조문도 검색할 수 있어요!'},
    'fr': {
        'a_greet': "Bonjour ! Je suis Aya, chargée de mission au Service du personnel de l'Université Soochow. Posez-moi toutes vos questions sur le personnel.",
        'a_explain': 'Je vous explique !', 'a_found': "J'ai trouvé quelques règles pertinentes.",
        'a_none': "Pour cette question, j'ai besoin de l'aide d'un collègue.",
        'a_staff': "Adressez-vous à la bonne personne selon le dossier, c'est le plus rapide !",
        'a_faq': 'Les questions les plus fréquentes sont rassemblées ici !',
        'o_intro': "Moi, c'est Ori. Je retrouve les articles des règlements pour vous !", 'o_search': 'Je consulte les règlements...',
        'o_found': 'Trouvé !', 'o_laws': 'Tous les règlements sont ici. Vous pouvez aussi chercher dans les articles !'},
}
have = {}
for lang, lines in LINES.items():
    d = os.path.join(VOICE, lang)
    have[lang] = sorted(k for k in lines if os.path.exists(os.path.join(d, k + '.mp3')))
    miss = [k for k in lines if k not in have[lang]]
    print(lang, 'have', len(have[lang]), 'missing', len(miss))
    for k in miss:
        print('   ', k, AYA_VOICE[lang] if k[0] == 'a' else ORI_VOICE[lang], lines[k])
    # 同一語言中，角色的台詞要全部錄好才啟用，避免同一角色一下錄音、一下瀏覽器語音
    have[lang] = [k for k in have[lang] if all(x in have[lang] for x in lines if x[0] == k[0])]
json.dump(have,open(os.path.join(VOICE, 'clips.json'), 'w'), ensure_ascii=False, indent=1)
