/* 網站設定。
 * LLM_ENDPOINT 留空：純靜態模式，答案來自人事室法規與預先整理的問答（GitHub Pages 即可運作）。
 * 若部署 worker/ 內的 Cloudflare Worker，填入其網址即可改由 Claude 依檢索到的條文即時撰寫回答。 */
window.HR_CONFIG = {
  LLM_ENDPOINT: '',
  // 設為 Worker 網址加 /tts，回答內容即由 ElevenLabs（Aya＝Heidi、Ori＝Lulu）朗讀；留空則用瀏覽器內建中文語音。
  TTS_ENDPOINT: '',
  OFFICE_PHONE: '(02)2881-9471',
  OFFICE_EXT: '5041'
};
