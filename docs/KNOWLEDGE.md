# es-paro-check 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `es-paro-check` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- （已備註待追蹤）西班牙 `LAW-SPEC.md` 現行適用視窗為 `2026-01-01` 至 `2026-12-31`，`reviewDue` 為 `2027-01-15`；2027 年官方是否調整 IPREM 須獨立查核 BOE／SEPE 後再另開法規跨年更新（本次 `v003` 同位取代未順延覆核日）。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在西班牙工作的受僱者於手機上 1 秒試算 SEPE 失業補助（El Paro）的領取月數（4–24 個月）、前 180 天 70% 與第 181 天起 60% 月領金額，以及依扶養子女數（0 / 1 / 2+）套用 2025–2026 IPREM 上下限後的實際給付。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ES`)**：僅針對西班牙（ES / SEPE）失業給付制度設計，公開清單標記 `data-region="ES"`。
- **語系與雙導流按鈕**：Beta 期內文 UI 支援 `es` + `en`（其餘語系回退 `en`），`tools/directory-names.json` 維持全 18 語系；`#share` 依 R053 放「？」說明彈窗頂端，`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 並只放「？」彈窗底部（絕不放主頁）。
- **100% 本機試算＋明確免責**：所有數字只留本機 `localStorage`，零上傳、零外部 CDN，主畫面與「？」說明頁清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」與 2025–2026 常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「SEPE Prestación contributiva duration (360-2160+ days -> 4-24 months), 70% first 180 days / 60% after, and IPREM min/max caps by children」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜IPREM 計算為何乘以 7/6（€600 → €700）｜西班牙 SEPE 計算雙薪月分攤（14 薪制度將額外 2 個月獎金按 1/6 分攤至每月），因此 2025–2026 延長沿用的月 IPREM €600 實際在上下限公式中以 €700/月（€600 + 1/6）計算：無子女下限 80%=€560、上限 175%=€1,225；1 子女下限 107%=€749、上限 200%=€1,400；2+ 子女上限 225%=€1,575。
- `2026-12-27`｜4.85% 社保扣除基準是「Base Reguladora」而非「實領毛額」｜SEPE 代扣受僱者社保（4.70% 一般風險 + 0.15% MEI = 4.85%）是乘在 **Base Reguladora** 上，再從毛額扣除；若高薪族毛額已被 IPREM 封頂，4.85% 仍按原 Base Reguladora 計算，已在 `descriptor.json` 嚴格實作。
- `2027-01-01`｜A 軌 `calculator-kit` 換代抓出舊版 `.xx5` 浮點誤差｜舊版 `calc.js` 用 `Math.round(val * 100) / 100`，對 `€1,000.15 × 0.70 = 700.105` 等邊界會因 IEEE-754 變成 `700.1049999999999` 而誤捨成 `€700.10`；2,000 組三方對拍中共抓出 110 組 `legacyBugsFixed`（全區間步幅 0.05 掃描有 22,581 筆差異），新版改採 BigInt `HALF_UP` 精確運算（`€700.11`）。
- `2027-01-01`｜`calc.js` 採單一引擎雙契約｜`engine.evaluate` 對非法或超界輸入（`<300`、`>6000`、負天數、非整數）一律撤回（`actionsAllowed: false`，供 R230 與嚴格呼叫端使用）；`calc.js` 的 `computeParo()` 仍透過 `normalizeConfig` 維持原版夾限相容契約，避免既有 UI 鍵入中斷或舊測試破版，所有算術皆由 `CalculatorKit.createCalculatorEngine` 執行、零重複公式。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜契約工時比例（`jornadaPct`）收進「？」說明彈窗｜依 TASTE 80/20 原則，主畫面只留「月 Base Reguladora」、「近 6 年投保天數」、「扶養子女數（0 / 1 / 2+）」三個最核心輸入，將偶爾調整的半日工時比例（100% / 75% / 50% / 25%）收進「？」內。
- `2026-12-27`｜雙導流連結白名單｜`tools/history.mjs` 的 `fixedHTML` 與 `tools/verify.mjs` 均僅放行 `#moreApps` 與 `#feedback`，且強制驗證 `#moreApps` 絕不出現於 `<dialog>` 之外。
- `2027-01-01`｜`calculator-kit` 換代保留 `es-paro-check.state.v1` 主鍵並提供無損 `v1 ↔ v2` 遷移函數｜避免升級與回退時洗白使用者既有資料；`loadState()` 可唯讀相容 `es-paro-check.state.v2`，寫入維持 `state.v1` 以確保可安全退回舊版。
- `2027-01-01`｜桌機雙欄一屏＋手機單行 44px 標頭｜`@media (min-width: 960px)` 用 `grid-template-areas` 將輸入放左欄、主結果與 24 個月 SVG 圖表放右欄（`1280×800` `shRatio=1.00` 且相容 `[hidden]` 的 `#lawReviewNotice` 黃條）；`.topbar` 改 `flex-wrap: nowrap` 避免 `390×844` 把 `?` 鈕擠到第二行（`96px → 44px`）。

### 踩坑解法
- `2027-01-01`｜`lookup.range`／`lookup.exact` 取出的 JSON 字串數字須轉型 BigInt｜`descriptor.json` 表格欄位若存字串（如 `"12"`），`batch-probes.mjs` 僅轉型 `bigint`，導致 R230 探針拿到 `'12'` 而失敗；對數值欄位接一顆 `math.add(x, { int: "0" })` 即可強制輸出精確 `BigInt`。
- `2027-01-01`｜`r230Probes.amount` 不可設下限 `min`｜`batch-regression.mjs` 的 `amountCases()` 固定測試 `'123'` 與 `'0'`，因此 `amount` 探針只設 `max`，領域下限（如 `300.00`）改由 `r230Probes.fields` 驗證。
- `2027-01-01`｜`history.mjs` 嚴禁程式碼或註解出現裸 `localStorage` 字樣｜僅放行 `localStorage.getItem(`／`setItem(`／`removeItem(`。

### 🚫 故意不做／已否決方案
- 不內建個人化 IRPF 階梯稅率試算（IRPF 依自治區與家庭申報情境差異極大，未經報稅試算易誤導；改提供未扣 IRPF 前之預估淨額並明確註記）。
- 換代時不引入 `calc-kit.css` 覆蓋既有 `style.css`（保護既有無印質感與手機 `44×44px` 熱區，免破壞視覺）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
