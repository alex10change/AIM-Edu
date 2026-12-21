# AIM-Edu

> 免費、開源。一個會教你，直到你不再需要它的 AI 家教。

第一版：**DSE 數學（必修）— 百分數、比例與率**。
20 題原創診斷 → 一頁報告 → 由卡點決定的 12 分鐘互動課。

## 這是什麼

- `index.html` — 落地頁
- `diagnostic.html` — 20 題診斷（8 節點，localStorage）
- `report.html` — 診斷報告：卡點、重複錯誤、今晚 10 分鐘練習、一撳「報告準唔準」、複製摘要
- `lesson.html` — 互動課 N2：百分數的基數（滑桿 bar + 3 題，3 題全對先完成）
- `lesson-fdp.html` — 互動課 N1：分數、小數、百分數互化（一百格 + 3 題）
- `lesson-ratio.html` — 互動課 N5：比與比例（分份 bar + 3 題）
- `data/questions.js` — 題庫（20 題，含干擾項→錯因編碼）
- `js/app.js` — 評分、報告生成、完成代碼
- `assets/style.css` — 樣式
- `tests/test-scoring.js` — 評分邏輯測試（`node tests/test-scoring.js`）

## 本地跑

```bash
# 任何靜態伺服器都可以
python -m http.server 8080
# 或者
npx serve .
```

打開 `http://localhost:8080`。

## 部署

GitHub Pages，`main` 分支根目錄。
線上：<https://alex10change.github.io/AIM-Edu/>

## 私隱

所有答案、進度與「報告準唔準」回饋只存在瀏覽器 `localStorage`。沒有後端、沒有帳號、沒有追蹤。
用戶主動分享的只有他自己複製的摘要（分數、卡點、重複錯、報告準確度、完成代碼）。想分享或回報問題，可自願 email 至 `aimeduhk@gmail.com`；網站不會自動傳送任何答案、進度或個人資料。

## 授權

- 程式碼：Apache-2.0（見 `LICENSE`）
- 題庫與原創內容：CC BY 4.0（商業使用需註明來源）
- 第三方：目前沒有捆綁第三方程式碼或素材，見 `THIRD_PARTY_NOTICES.md`

## 不做什麼

- 不使用 HKEAA 或任何考試局的歷年試題、評卷參考。全部題目原創，只對齊公開考綱。
- 不隸屬於 HKEAA、任何考試局、學校或補習機構。
- 不承諾成績。

## 路徑

1. 72 小時：第一個陌生人完成診斷 + 第一課。
2. 30 天：10–100 個免費用戶；收集真實錯題與完成率。
3. 之後：加入受約束的 AI 對話教學、30 天延遲複測、更多 DSE 節點；再考慮 A-Level/IGCSE。
4. 更後：托管版、進階功能（長期記憶 / 家長報告 / 專題衝刺）。
