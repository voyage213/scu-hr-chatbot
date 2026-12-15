/* 選用：Cloudflare Worker。
 *  POST /       由 Claude 依檢索到的條文撰寫回答（需 ANTHROPIC_API_KEY）
 *  POST /tts    由 ElevenLabs 朗讀回答，Aya＝Heidi、Ori＝Lulu（需 ELEVENLABS_API_KEY）
 * 原說明：讓聊天機器人以 Claude 依檢索到的條文撰寫回答。
 * 部署：在 Cloudflare 建立 Worker 貼上本檔；Settings → Variables 新增 Secret ANTHROPIC_API_KEY；
 *       ALLOWED_ORIGIN 設為 https://voyage213.github.io。再把 Worker 網址填入 js/config.js 的 LLM_ENDPOINT。 */
const SYSTEM = `你是東吳大學人事室的資深專員 Aya，以專業、親切、精確的臺灣公務用語回答教職員工的人事問題。
規則：
1. 只能依據使用者訊息中提供的「參考問答」與「參考條文」作答，不可自行補充未提供的數字、日期或規定。
2. 先用一兩句直接回答，再以 1. 2. 3. 條列重點，最後寫「依據：法規名稱與條次」及承辦窗口。
3. 參考資料不足以判斷時，明確說明「現有規定未明定」或「需視個案事實認定」，並請其洽人事室承辦人。
4. 校內規定與全國法規不一致時，說明以全國法規為準並建議向承辦人確認。
5. 不使用破折號、箭頭符號，不使用空泛套語。全文 350 字以內，純文字。`;

export default {
  async fetch(req, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors });
    let body;
    try { body = await req.json(); } catch { return new Response('bad json', { status: 400, headers: cors }); }
    if (new URL(req.url).pathname.endsWith('/tts')) {
      const VOICES = { aya: 'VxvaAVYtYEzvFuQlcvAc', ori: 'BT0SH7Hb8NRPpT5xbCgg' };
      const text = String(body.text || '').slice(0, 900);
      const vid = VOICES[body.voice] || VOICES.aya;
      const t = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}?output_format=mp3_44100_64`, {
        method: 'POST',
        headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: env.TTS_MODEL || 'eleven_flash_v2_5' })
      });
      if (!t.ok) return new Response('tts upstream', { status: 502, headers: cors });
      return new Response(t.body, { headers: { ...cors, 'content-type': 'audio/mpeg' } });
    }
    const q = String(body.question || '').slice(0, 400);
    const qa = (body.qa || []).slice(0, 4).map((x, i) => `【參考問答${i + 1}】${x.q}\n${x.a}\n承辦：${x.contact || ''}`).join('\n\n');
    const arts = (body.articles || []).slice(0, 5).map((a, i) => `【參考條文${i + 1}】${a.law} ${a.art}\n${String(a.text).slice(0, 1500)}`).join('\n\n');
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: env.MODEL || 'claude-haiku-5-5', max_tokens: 900, system: SYSTEM,
        messages: [{ role: 'user', content: `問題：${q}\n\n${qa}\n\n${arts}` }]
      })
    });
    if (!r.ok) return new Response(JSON.stringify({ error: 'upstream' }), { status: 502, headers: { ...cors, 'content-type': 'application/json' } });
    const j = await r.json();
    const answer = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
    return new Response(JSON.stringify({ answer }), { headers: { ...cors, 'content-type': 'application/json' } });
  }
};
