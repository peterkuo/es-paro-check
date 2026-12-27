# es-paro-check 接手紀錄

## 專案定位與地區標記
- **產品名稱**：西班牙失業補助 Paro 試算（ES Paro Unemployment Calc）
- **Slug / 預期 Repo**：`es-paro-check` / `peterkuo/es-paro-check`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（Spain，公開清單 `webApps` 標記 `data-region="ES"`）。
- **語系政策**：依 `webapp-kit/languages.md` 與 Phase 2 Beta 規範，產品內文 UI 提供 `es` + `en`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明適用西班牙（ES）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生 custom SVG-to-PNG 圖示（`180/192/512`）、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門（重度無頭測試需先向 `concurrency-gate.mjs` 取槽位）：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-paro-check --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-paro-check
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成獨立 Git 初始化（`main` 分支）與乾淨本機 commit（`v001 · Beta`），已登記 Local `catalog.mjs`（`ES Paro Unemployment Calc`）。
- **待辦 GH 發布**：**待 GH 發布員統一建倉（`peterkuo/es-paro-check`）、推送 `main`、啟用 GitHub Pages（預期正式網址 `https://peterkuo.github.io/es-paro-check/`）、線上驗收並投遞 `directory-queue`（標註 `data-region="ES"` 與 `Beta` 標籤）**。本開發對話依產線單線解耦規則不執行 `gh repo create` 或 `git push`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192`、`512`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 360–2160+ 天數階梯、70%/60% 費率、IPREM 0/1/2+ 子女上下限、半日工時 `jornadaPct` 與 4.85% 社保試算、`[es, en]` 回退、18 語系 `directory-names.json`、`#moreApps` 僅在 `<dialog>` 與白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-paro-check --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-paro-check`（併發閘門保護下）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`）：PASS（0 水平溢位、0 遮擋、手機按鈕全數 ≥ 44×44px；實測 `360d`、2+ 子女上限、`50% jornada`、Reset+Undo、`?` 彈窗 `#share` / `#moreApps`、`es`/`en` 切換與 `file://offline.html`，0 console/page errors）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：西班牙 SEPE 2025–2026 年度官方常數——IPREM 月基準 €600（含 1/6 額外薪資係數為 €700/月）、近 6 年投保天數 360–2,160+ 天對應 120–720 天（4–24 個月）補助期、前 180 天 70%／第 181 天起 60% Base Reguladora、IPREM 下限（無子女 80% = €560／有子女 107% = €749）與上限（無子女 175% = €1,225／1 子女 200% = €1,400／2+ 子女 225% = €1,575）、按契約工時比例（`jornada`）縮放上下限，以及受僱者社保扣繳 4.85%（4.70% Contingencias Comunes + 0.15% MEI）於 Base Reguladora 上扣除（未扣除個人化 IRPF 預扣稅）。

## 已知限制與下一步
- 個人化 IRPF 所得稅預扣率因家庭成員與年度累計所得而異，本試算僅呈現未扣 IRPF 前的稅前與扣除 4.85% 社保後之預估淨額。
- 轉正（移除 `Beta` 標記）前須依規範評估補齊全 18 語系 UI 與完成 5 角色黑盒假人驗貨（Persona QA）及實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:12:59.094Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-paro-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-paro-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-paro-check --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
