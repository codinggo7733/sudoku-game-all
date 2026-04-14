# Zen Sudoku - 前後端專案

一個使用 React + Express + TypeScript 開發的數獨遊戲。

## 專案結構

```
/
├── src/              # 前端 React 程式碼
├── server/           # 後端 Express 程式碼
│   ├── index.ts      # Express 入口
│   ├── routes/       # API 路由
│   └── lib/          # 後端邏輯（數獨生成）
├── dist/             # 前端 build 輸出
└── dist-server/      # 後端 build 輸出
```

## 開發模式

需要同時啟動前端和後端：

```bash
# Terminal 1 - 啟動前端 (port 3000)
npm run dev

# Terminal 2 - 啟動後端 (port 3001)
npm run dev:server
```

前端會透過 Vite proxy 將 `/api/*` 請求轉發到後端。

## 生產模式

```bash
# 1. 建置前後端
npm run build

# 2. 啟動伺服器（同時 serve 靜態檔案和 API）
npm start
```

生產模式下，Express 會在同一個 port 提供前端靜態檔案和 API。

## 測試

### 自動化測試
使用測試腳本一鍵測試所有 API：

```bash
./test-api.sh
```

需要安裝 `jq` 指令：
```bash
# macOS
brew install jq

# Ubuntu/Debian
sudo apt-get install jq
```

### 手動測試

#### 測試 Health Check
```bash
curl http://localhost:3001/api/health
```

#### 測試取得數獨題目
```bash
curl http://localhost:3001/api/puzzle
```

#### 測試 AI 提示（需要完整 9x9 資料）
```bash
curl -X POST http://localhost:3001/api/ai/hint \
  -H "Content-Type: application/json" \
  -d '{"puzzle":[[...9x9...]],"solution":[[...9x9...]],"row":0,"col":2}'
```

詳細測試範例請參考 `test-api.sh` 腳本。

## 環境變數

### 數獨相關
- `GET /api/puzzle` - 取得新的數獨題目
- `GET /api/health` - 健康檢查

### AI 功能（需要 Gemini API key）
- `POST /api/ai/hint` - 取得智慧提示
  ```json
  {
    "puzzle": [[...]],
    "solution": [[...]],
    "row": 0,
    "col": 2
  }
  ```

- `POST /api/ai/analyze` - 分析棋盤狀態
  ```json
  {
    "puzzle": [[...]],
    "solution": [[...]]
  }
  ```

## 環境變數

複製 `.env.example` 為 `.env` 並設定：

```
GEMINI_API_KEY=your_api_key_here
PORT=3001
NODE_ENV=development
```

## 技術棧

- 前端：React 19, TypeScript, Vite, TailwindCSS, Motion
- 後端：Express, TypeScript
- AI：Google Gemini API
