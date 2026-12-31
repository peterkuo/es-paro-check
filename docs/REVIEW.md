# es-paro-check 多觀點產品評審報告（v2.0）

- **評審日期**：2026-12-27｜**批次**：B7-A（ES）｜**版本**：`v001 · Beta`
- **總分**：**91 / 100**（🏆 **推薦轉正候選 `candidate90`**｜補 1 行 `R105 !important` 並過 `PERSONA-QA` 即可摘除 Beta）

## 五維評分表

| 維度 | 分數 | 核心評語 |
|---|---:|---|
| 價值與痛點定位 | 94 | 1 秒算清西班牙 SEPE 失業給付月數（4–24 個月）、前 6 月 70%／之後 60% 與 IPREM 上下限封頂 |
| 視覺美學與克制 | 92 | 首屏大字號 `€1,225.00 / mo`、`Capped at IPREM max` 標籤與下一檔解鎖提示（`+180 days unlocks 14 months`）極貼心 |
| 雙端佈局與互動 | 92 | 桌機（`shRatio=1.61`）與手機（`shRatio=1.75`）零溢位、零重疊、零過小按鈕，單手滑桿與快捷鈕順暢 |
| 規範與隱私底線 | 88 | `R110`、零 CDN、零錯誤、離線全 PASS；僅缺 `R105 !important`（live `hidViol=0`） |
| 在地法規完整度 | 92 | 精準實作 IPREM 7/6（€600→€700）與 4.85% 社保按 Base Reguladora 扣除（非實領毛額）等易錯細節 |

## 合規與底線核查

- **R105 全域 `[hidden]`**：⚠️ 缺 `!important`（靜態 `R105=N`，實機 `hidViol=0`）
- **R110 雙導流與分享**：✅ PASS（`#moreApps` 僅置於「？」底部；`#share` 依 R053 置於「？」頂端）
- **R042 / 穩定度**：✅ PASS（`console=0`、`page=0`、`failReq=0`、`extReq=0`、`CDN=0`、`NativeDlg=[]`、`Offline=Y`）
- **地區法規與免責**：✅ 標示 `ES Only`、2025–2026 SEPE/IPREM 常數與未扣 IRPF 免責提示

## 尊重 `KNOWLEDGE.md` 定位確認

- 尊重「不內建個人化 IRPF 階梯稅率試算、改提供未扣 IRPF 前淨額」的 Anti-Pattern，以及將工時比例（`jornadaPct`）收進「？」的 80/20 主頁克制。

## 實機截圖觀察（桌機 1280×800 ＋ 手機 390×844）

- **桌機**：首屏直接給出 Phase 1（`€1,225.00 / mo`）、Phase 2（`€1,080.00 / mo`）、領取總月數與總毛額；下方 Base Reguladora、投保天數 5 顆快捷鈕（360d–2160d）與 0 / 1 / 2+ 子女 IPREM 切換一目了然，底部附 `paroSvg` 圖表。
- **手機**：`shRatio=1.75` 精煉流暢，5 顆投保天數鈕呈 3+2 排列整齊好點，零截字零溢位。

## Top 2 高槓桿建議

1. **補齊 R105 底線（1 行 CSS）**：於 `style.css` 加入 `[hidden] { display: none !important; }`。
2. **轉正前過 `PERSONA-QA`**：驗證低於 360 天（無給付資格）與兼職工時比例（50% jornada）時 IPREM 上下限縮放提示。
