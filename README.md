# Life Toolkit｜個人生活決策工具箱 V1.0

Personal decision-making and life management tools.

將決策公式、思考模型及 SOP 轉化為可重複使用的互動工具，減少日常決策成本。

- [工具箱首頁](https://billwangch-ailab.github.io/life-toolkit/)
- [時間成本與決策效益計算器](https://billwangch-ailab.github.io/life-toolkit/calculators/decision_roi.html)
- [決策指南](https://billwangch-ailab.github.io/life-toolkit/sop/decision_making.html) · [Markdown 原文](sop/decision_making.md)

## 使用與功能

直接用瀏覽器開啟 `index.html`，或執行 `python3 -m http.server 8000` 後開啟 `http://localhost:8000`。無建置步驟、後端、帳號或付費 API。

計算器保留原始 decision_roi.html 的輸入、即時計算、成本收益比較圖、決策參考、Notion 複製、TXT 匯出、手動複製紀錄、重設與決策原則。新增 Markdown 匯出、深淺色模式、響應式排版、本機自動保存與清除、輸入驗證及完整公式說明。示範為虛構資料。

## 公式

| 指標 | 公式 |
| --- | --- |
| 預期收益 | 新增收益 × 成功機率 |
| 追加成本 | 每小時時間價值 × 追加時數 + 額外支出 |
| 未來預期淨效益 | 預期收益 − 追加成本 |
| 損益兩平成功機率 | 追加成本 ÷ 新增收益 |
| 可追加時間上限 |（預期收益 − 額外支出）÷ 每小時時間價值 |
| 預期 ROI | 未來預期淨效益 ÷ 追加成本 × 100% |

沉沒時間成本獨立呈現。金額使用 USD，最大 10 億；時間最大 100,000 小時；機率 0–100%。空白、非有限值、負數及超出範圍會停用結果與匯出。零成本的 ROI 不適用；零收益有成本時無法損益兩平；零時間價值且收益可涵蓋支出時模型無時間上限；收益低於額外支出時無可行追加時間。

## 隱私

無第三方 JavaScript、字型、分析追蹤或網路 API。輸入僅保存在 `localStorage` 的 `life-toolkit.decision.v1`；主題使用 `life-toolkit.theme`。清除只移除此工具的兩個鍵，不清除其他網站資料。清除後暫停保存，直到下次修改。分享網站 URL 不包含輸入。GitHub Pages 主機仍會接收一般網頁請求；工具不將輸入傳送給主機。匯出檔案與剪貼簿由使用者自行管理。

## 專案結構與擴充

- `index.html`：工具首頁，新增真實工具時加入連結卡片。
- `calculators/decision_roi.html`：計算器。
- `assets/`：共用樣式、主題、純計算模型與介面邏輯。
- `sop/decision_making.html`：正式決策指南閱讀頁，附步驟導覽與計算器入口。
- `sop/decision_making.md`：可下載的決策流程原文。
- `tests/decision-model.test.cjs`：公式與輸入邊界測試。

## 驗證

執行 `node --test tests/decision-model.test.cjs`。介面需額外驗證手機、平板與桌面寬度，檢查滑桿同步、重新載入還原、清除、深淺色切換、剪貼簿與兩種匯出。

## GitHub Pages

此專案可由 `main` 分支根目錄直接發布。Repository → Settings → Pages → Deploy from a branch → `main` / `/ (root)`。`.nojekyll` 避免不必要的 Jekyll 處理。

決策建議僅供參考，品質、安全與心理負擔等非金錢因素需另行判斷。
