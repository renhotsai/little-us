# Little Us · 我們的戀愛日記

一款章節制的合併（merge）手機遊戲，每一章都是一段真實的回憶。
Q 版扁平風格，角色美術分層可換裝，內容以資源包形式外掛。

## 現況

首發垂直切片：三章，可完整遊玩、可過關、可存檔。

| 章 | 標題 | 合成鏈頂端 |
|---|---|---|
| 1 | 在 T&T 遇見你 | 那天的收據 |
| 2 | 你上課做的那些 | 綁緞帶的點心盒 |
| 3 | 滷肉飯的誤會 | 兩副碗筷的餐桌 |

## 開發

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 產出 dist/
```

手機測試：`npm run dev -- --host`，用手機開同網段的網址；
iPhone 上 Safari「加入主畫面」即可當成 App 使用。

## 架構決策

- **TypeScript + Phaser 3 + Vite**，之後用 Capacitor 打包成 iOS / Android App
- **章節即資源包**：`src/data/pack.zh-Hant.ts` 的結構就是未來遠端資源包的格式。
  加新章節＝上傳一包資料，不需要送商店審核（只送資料與素材，不送程式碼，符合 Apple 規範）
- **文字全走內容包**，之後加英文只要多一份 pack，不動程式
- **角色美術分層**：`body / hair / outfit / accessory / face`，
  之後出造型只需新增 outfit 那一層
- **存檔目前是純本機** localStorage，附匯出／匯入備份碼；
  上線前再接 Supabase（帳號、雲端存檔、資源包 CDN）
- **內購恢復不需要帳號系統**——App Store / Google Play 的內購本來就綁平台帳號

## 目錄

```
public/assets/items/   合成鏈物件 SVG（每章 6 階）
public/assets/chars/   角色分層 SVG
src/data/              內容包與型別（= 未來的遠端資源包）
src/scenes/            Boot / Title / Map / Story / Board
```
