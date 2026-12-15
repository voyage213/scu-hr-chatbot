# 東吳大學人事室｜人事諮詢小幫手 Aya & Ori

依東吳大學人事室公開法規、教師手冊與人事室常見問答，回答教職員工的人事問題的靜態網站（GitHub Pages）。

- **Aya（人事室專員）**：以專員口吻回答，表情隨對話狀態切換（聆聽、思考、說明、需轉承辦人）。
- **Ori（法規助理）**：每則回答附上法規條次，點選即開啟條文全文與官方原文連結。
- **分頁**：線上諮詢、常見問題 FAQ（依類別與關鍵字搜尋）、法規總覽（全文搜尋）、承辦窗口（業務與分機）。

## 運作方式

1. `data/raw/`：從人事室網站與秘書室法規彙編擷取的法規文字、常見問答、作業須知、成員職掌；`data/raw/national/` 為全國法規節錄。
2. `tools/build_kb.py`：把法規切成逐條，產生 `data/articles.json`。
3. `data/qa/qa_*.json`：依法規撰寫的專員問答（A 聘任升等評鑑、B 請假休假、C 薪資保險退休、D 職員計畫人員工讀生、E 遴選申訴霸凌獎懲），另納入人事室網站原有問答（F）。
4. `tools/merge_qa.py`：合併成網站載入的 `data/kb.json`。
5. `js/engine.js`：中文二字詞 BM25 檢索加同義詞擴充；先比對問答，找不到時改列最相關條文，再找不到則轉介承辦人。

更新法規後：

```bash
python3 tools/build_kb.py && python3 tools/merge_qa.py
```

測試問答：

```bash
node tools/ask.js "職員婚假幾天" "系主任選不出來怎麼辦"
```

## 語音（ElevenLabs）

- 固定台詞為 ElevenLabs 預錄檔（`assets/voice/`）：Aya＝Heidi（溫暖台灣華語），Ori＝Lulu（活潑動畫聲線），模型 eleven_v4。
- 回答內容：`js/config.js` 的 `TTS_ENDPOINT` 設為 Worker 網址加 `/tts`，即由 ElevenLabs 即時朗讀；留空則用瀏覽器內建中文語音。
- 頁首「語音開／關」可切換；每則回答旁有朗讀與停止鍵。瀏覽器規定需先點擊頁面才能播放聲音。

## 多語版（中文、English、日本語、한국어、Français）

頁首右上可切換語言（或網址加 `?lang=en`、`ja`、`ko`、`fr`），選擇會記在瀏覽器。頁首與分頁一律中外對照（中文版對照英文）。

- 介面文字：`js/i18n.js`。
- 問答譯文：`data/i18n/<lang>/A.json … F.json`；法規名稱與承辦人業務：`data/i18n/<lang>/meta.json`。翻譯原則見 `data/i18n/BRIEF.md`。
- 組合：`python3 tools/build_i18n.py` 產生 `data/i18n/kb_<lang>.json`。中文問答改版後，該題譯文會列為過期（stale），補譯後再執行。
- 檢查：`node tools/eval_i18n.js`，同一問題的五種語言問法應找到相同或同主題的問答。
- 條文全文維持中文；外語版的法規名稱為參考譯名。

完整重建：`python3 tools/build_kb.py && python3 tools/merge_qa.py && python3 tools/build_i18n.py`

## 外語版語音

外語版 Aya、Ori 的固定台詞（打招呼、說明、找到了等 10 句）放在 `assets/voice/<lang>/<id>.mp3`，以 ElevenLabs（eleven_v4）錄製。外語版 Aya 用較高、明亮的年輕女聲（英 Delilah、日 AOI、韓 Bee、法 Marion F.），Ori 用清楚的成年男聲（英 Danny、日 Benny、韓 Kwan、法 Victor Doré；中文版仍為 Lulu）；聲音編號與台詞見 `tools/voice_clips.py`。

錄好後執行 `python3 tools/voice_clips.py` 更新 `assets/voice/clips.json`。同一語言中某角色的 10 句（Aya 6 句、Ori 4 句）全部到齊才會啟用錄音，否則該角色改用瀏覽器語音（Aya 用高音女聲，Ori 優先用該語言的男聲，沒有男聲時音調調低）。回答內容一律用瀏覽器語音朗讀。

## 背景音樂

`assets/music/bgm.mp3`：ElevenLabs Music（eleven_music_v2_5）產生的 90 秒輕柔鋼琴純音樂，循環播放。頁首「音樂開／關」切換，預設關閉；Aya、Ori 說話時音量自動調低。換曲只要以同檔名覆蓋。

## 校園背景照片

`assets/bg/` 取自 Wikimedia Commons（作者與授權見 `assets/bg/credits.json`，網頁左下「校園照片來源」可查看）。

## 選用：Claude 即時撰寫回答

預設為純靜態模式。若要讓沒有預先整理的問題也能由 AI 依條文撰寫回答，部署 `worker/worker.js` 為 Cloudflare Worker（API 金鑰存在 Worker 的 Secret，不會出現在網頁），再把網址填入 `js/config.js` 的 `LLM_ENDPOINT`。

## 聲明

本系統回答僅供參考，個案適用以人事室承辦人認定及最新公告法規為準。
