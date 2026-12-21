# AGENTS.md — funnywebsitegoodapi

> 繼承上層 [../../AGENTS.md](../../AGENTS.md) 的繁體中文、誠實與安全原則；本檔補充本專案專屬邊界。

## 專案快照
- 名稱：Stupid Cat / Funny Website（`my-funny-website`）
- 技術棧：React 18、Vite、Tailwind CSS、React Router、Framer Motion / GSAP / Three.js、Express / Socket.io、Google Generative AI
- 部署與分支：Vercel 正式站 `https://funnywebsitegoodapi.vercel.app/`；Git 遠端 `origin`（GitHub `chihpao/funnywebsitegoodapi`），另有改版分支 `design/cat-entry-2026-12-08`

## 核心目錄與入口
- `src/`：前端主應用（Vite 建置輸出至 `dist`）
- `backend-chatbot/`：聊天機器人後端（`node api/server.js`）
- `server/`：API 伺服器（pnpm script `dev:api`）
- `pages/`：Vercel API 路由目標（依 `vercel.json` 將 `/api/chatbot` 導向 `/pages/api/chatbot`）
- `vercel.json`：Vercel 路由與 `hkg1` 區域設定

## 常用指令（從 `package.json` 讀取，未於本輪實跑）
```powershell
pnpm install
pnpm run dev:frontend   # vite
pnpm run dev            # 同時啟動 backend-chatbot 與 vite
pnpm run dev:all        # 同時啟動 server、backend-chatbot 與 vite
pnpm run build          # vite build
pnpm run lint           # eslint .
pnpm run preview        # vite preview
```

## 開發與安全邊界
- **嚴禁暴露環境秘密**：本目錄含 `.env.local` 與 `.env.production`，絕不將金鑰、Token 或 API 秘密寫入文件、截圖或 Git 提交。
- **保留改版與整合分支**：勿隨意刪除 `design/cat-entry-2026-12-08` 等既有分支。
- **路由與部署注意**：修改前端路由或 `/api/chatbot` 轉址時，同步確認 `vercel.json` 與 `vite.config.js`。

## 上層同步提醒
- 有新部署、分支合併或重大改版時，同步更新 `../../../PROJECTS.md` 與 `../../../README.md`。
