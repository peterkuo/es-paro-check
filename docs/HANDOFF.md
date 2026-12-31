# es-paro-check 接手紀錄

## 專案定位與地區標記
- **產品名稱**：西班牙失業補助 Paro 試算（ES Paro Unemployment Calc）
- **Slug / Repo**：`es-paro-check` / `https://github.com/peterkuo/es-paro-check`（Public，`main`）
- **正式網址**：https://peterkuo.github.io/es-paro-check/
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2：**`ES`**（`data-region="ES"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `es` + `en`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系。
- **目前版本**：`v003 · Beta`（`version.js` 為 `v003`，頁首純文字顯示 `v003 · Beta by TaiOne`；已於 `v003` 完成 A 軌 `calculator-kit` 同位取代）。

## 預覽編號與離線單檔
- 執行 `node tools/prepare-preview.mjs` 維持預覽版號 `v003`（相對 `origin/main` `v002`）並同步建置 `offline.html`（內嵌 `calc-kit.js`、`calc-descriptor.js`、`calc.js`、`locales.js`、`app.js`、`style.css` 與完整 MIT License）。
- `offline.html` 零外部 CDN，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結。

## 本機預覽、測試與驗證指令
```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/differential-test.mjs
node C:\projects\webApp\webapp-kit\tools\check-law-spec.mjs es-paro-check --require-r0-verified
node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs es-paro-check --require-law-spec --smoke
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-paro-check --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-paro-check
```

## v003 A 軌 `calculator-kit` 同位取代摘要
- **R0 雙核確認**：`docs/LAW-SPEC.md` 為 `R0-VERIFIED`（LGSS Arts. 266–270，`2026-01-01` 至 `2026-12-31`，`reviewDue: 2027-01-15`，未順延覆核日）。
- **Parity Matrix（零功能閹割）**：
  - 保留（`preserved`）：PWA 身分（`scope: "./"`、`start_url: "./"`，無新加 `id`）、LGSS Art. 269 領取月數階梯（360–2,160+ → 4–24 個月）、70%/60% 兩階段費率、IPREM 14 薪換算（€600 → €700/月）與子女數上下限、`jornadaPct`（100/75/50/25%）、Base Reguladora 扣除 4.85% 社保（未扣 IRPF）、24 個月純 SVG 長條圖、下一檔天數提示、phase 6 `syncAmountRange` 微調錨定修補、phase 9 `#language` 收進 `<dialog>` 與 `data-region="ES"`、`es-paro-check.state.v1` / `es-paro-check.language` 儲存鍵、Reset + Undo（`popover="manual"` Toast）、`#share` / `#moreApps` / `#feedback` / `versions.js`。
  - 修正（`corrected`）：消除舊版 `Math.round(val * 100) / 100` 在 `.xx5` 邊界的 IEEE-754 浮點誤差（改由 `calculator-kit` BigInt `HALF_UP` 精確運算；例如 Base `€1,000.15` 的 Phase 1 從舊版 `€700.10` 修正為 `€700.11`）。
  - 改善（`improved`）：補齊 `LAW_META` 與跨 `reviewDue`（`Europe/Madrid` 時區）低調黃條提示（維持開放試算，清零 `stability-lint` 既有 2 項警告）；升級桌機 `1280×800` 雙欄一屏排版（`shRatio=1.00`，免捲動）並修正手機 `390×844` `<header>` 折行問題（`96px → 44px`）與西班牙文 `1 día` 單數提示。
- **核心產物**：
  - `tools/calculator-kit/descriptor.json`（56+ 節點純宣告 DAG，零 `eval`/外掛）
  - `tools/oracles/index.json`（12 筆獨立手算／官方基準 Oracle + R230 amount/field/boundary 探針）
  - `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/runtime/*`、`tools/batch-profile.json`、`tools/batch-probes.mjs`
  - `calc.js`（單一引擎相容轉接層，保留原匯出函式與 `LAW_META`、`transformStateV1ToV2` / `projectStateV2ToV1`）
  - `tools/differential-test.mjs`（2,000 組三方對拍＋守恆／單調性／無效撤回／時區／回退演練，零外部跨倉依賴）

## v003 已測項目與結果
- `check-law-spec.mjs es-paro-check --require-r0-verified`：PASS（`R0-VERIFIED`，2 官方來源，5 筆手算，2 筆有效 log）
- `node --test tools/verify.mjs`：19/19 PASS
- `node tools/differential-test.mjs`：PASS（**2,000 組**：`matched=1,890`、`legacyBugsFixed=110`、`regressions=0`、`bothWrong=0`、`unresolved=0`；9 組非法／超界輸入正確撤回；`2027-01-01` 超期 ruleSet 回傳 `notApplicable`；`Europe/Madrid` `reviewDue` 邊界與 `v1 ↔ v2` 無損遷移回退全通過）
- 雙向回退／損壞保存與突變測具（`migration-test.mjs` + `validateDescriptor` + `compileCalculatorPackage`）：PASS（`rollbackDrill=ok`、`corruptV2=corrupt-v2-preserved`、4/4 突變攔截：`dag-cycle`、`missing-oracle`、`missing-boundary-probe`、`360d-off-by-one`）
- `verify-calc-app.mjs es-paro-check --require-law-spec --smoke`：PASS（`oracleCount=12`、`r230Checks=8`、`stability-lint` **0 error(s), 0 warn(s), 1 info**、`stability-smoke` **8/8 gates**）
- Chrome 無頭截圖實看與自評（`1280×800` 雙欄 + `390×844` 手機 + `file://offline.html`）：**自評 93 / 100（0 P0 / 0 P1，含 R203 最短路徑）**；桌機 `shRatio=1.00`、`headerH=44px`、手機 `headerH=44px`、`shRatio=1.64`、0 水平溢位、0 小按鈕（`>=44px`）、0 console/page error、`1000.15 -> €700.11`、`5200 -> 5175` 實測通過。

## 歷史發布紀錄與已知限制
- **2026-12-27 (`v001`)**：首版發布上線（`7c6ddf4`），`v001` 評審 91/100（`docs/REVIEW.md`）。
- **2026-12-27 (`v002`)**：補齊 R105/R154 CSS 防護（`e3681f1`），準備由 `tools/publish.mjs` 歸檔至 `history/v002.html`。
- **2027-01-01 (`v003`)**：完成 A 軌 `calculator-kit` 同位取代、BigInt `HALF_UP` 修浮點誤差、`LAW_META`/`reviewDue` 告警、桌機雙欄一屏與手機單行標頭。待 `publish.mjs` 歸檔 `v002`、推送 `origin/main` 並投遞 `directory-queue`。
- **已知限制與下一步**：
  - 個人化 IRPF 預扣稅不納入計算（已在介面與說明清楚標註）。
  - `reviewDue` 為 `2027-01-15`；若西班牙 2027 財政法更新 IPREM 或 SEPE 上下限，須另開跨年法規更新（不混同本次換代）。
  - 轉正（移除 `Beta`）前仍須評估補齊 18 語系 UI 與 `PERSONA-QA` 黑盒假人驗貨。
  - 通知共用庫維護者同步 `webapp-kit/tools/regional-inventory.json` 中 `es-paro-check` 之 `engine: "calculator-kit"`、`hasLawMeta: true`、`reviewDue: "2027-01-15"`（本對話嚴守不改 `webapp-kit`）。
