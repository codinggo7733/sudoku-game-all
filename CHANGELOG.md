# 專案修改紀錄

## 2026-04-14 - 前後端分離架構建立

### 新增檔案

#### 後端程式碼
- `server/index.ts` - Express 伺服器入口，處理 API 路由和生產環境靜態檔案服務
- `server/routes/puzzle.ts` - 數獨題目 API 路由 (`GET /api/puzzle`)
- `server/lib/sudoku.ts` - 數獨生成邏輯（從前端遷移）

#### 設定檔
- `tsconfig.server.json` - 後端 TypeScript 編譯設定，輸出到 `dist-server/`

### 修改檔案

#### `package.json`
- 新增 `dev:server` script - 使用 tsx watch 啟動後端開發伺服器
- 修改 `build` script - 同時建置前端和後端
- 新增 `start` script - 生產模式啟動（NODE_ENV=production）
- 修改 `clean` script - 清除 dist 和 dist-server

#### `vite.config.ts`
- 新增 proxy 設定，開發時將 `/api` 請求轉發到 `http://localhost:3001`

#### `src/components/SudokuBoard.tsx`
- 移除 `generatePuzzle` import
- 修改 `startNewGame` 函數為 async，改用 `fetch('/api/puzzle')` 從後端取得題目
- 新增錯誤處理 try-catch

#### `.gitignore`
- 新增 `dist-server/` 排除後端建置輸出
- 新增 `.env` 和 `.env.local` 排除環境變數檔案

#### `README.md`
- 更新專案說明，包含前後端架構
- 新增開發模式和生產模式使用說明
- 新增 API 端點文件
- 新增技術棧說明

### 架構變更

**開發模式：**
- 前端：Vite dev server (port 3000)
- 後端：Express server (port 3001)
- 前端透過 Vite proxy 轉發 API 請求

**生產模式：**
- Express 同時提供靜態檔案和 API
- 單一 port 運行

### 優點
1. API key 不再暴露在前端程式碼
2. 數獨生成邏輯在後端執行，減輕前端負擔
3. 為未來功能擴展做好準備（資料庫、使用者系統、AI 功能）
4. 易於部署到雲端伺服器

---

## 2026-04-14 - 清理前端冗餘程式碼

### 修改檔案

#### `src/lib/sudoku.ts`
- 移除 `generatePuzzle` 函數（已遷移到後端）
- 移除 `generateEmptyGrid` 函數（僅後端需要）
- 移除 `isValid` 函數（僅後端需要）
- 移除 `solve` 函數（僅後端需要）
- 移除 `countSolutions` 函數（僅後端需要）
- 保留 `Grid` type（前後端共用）
- 保留 `isBoardComplete` 函數（前端遊戲邏輯需要）

**原因：** 數獨生成邏輯已完全遷移到後端，前端只需保留遊戲驗證功能。

---

## 2026-04-14 - 安全性修正：移除前端 API key 暴露

### 修正內容

#### `vite.config.ts`
- **移除 `define` 區塊**：不再將 `GEMINI_API_KEY` bundle 進前端 JS
- **移除 `loadEnv` import**：前端不再需要讀取環境變數
- **安全性提升**：API key 完全不會出現在瀏覽器可見的程式碼中

#### `.env.example`
- 更新說明文字，強調 API key 僅供後端使用
- 新增 `PORT` 環境變數（後端伺服器 port）
- 新增 `NODE_ENV` 環境變數（環境模式）
- 移除 AI Studio 相關的舊註解

#### `.env` (新增)
- 建立實際環境變數檔案
- 使用虛擬 API key：`AIzaSyDEMO_KEY_1234567890abcdefghijklmnopqr`
- 設定預設 PORT 為 3001
- 設定預設 NODE_ENV 為 development

#### `server/index.ts`
- **新增 `dotenv.config()`**：載入 `.env` 檔案
- **新增 health check 端點**：`GET /api/health` 可檢查伺服器狀態和 API key 是否設定
- **改善啟動訊息**：顯示環境模式和 API key 設定狀態

### 安全性改善

**修正前：** ❌
- Gemini API key 被 Vite bundle 進前端 JavaScript
- 任何人打開瀏覽器開發者工具都能看到 API key
- 嚴重的安全漏洞

**修正後：** ✅
- API key 只存在於後端 `.env` 檔案
- 前端完全無法存取 API key
- 未來 Gemini AI 功能將透過後端 API 呼叫

### 測試方式

```bash
# 啟動後端後，檢查 health endpoint
curl http://localhost:3001/api/health

# 預期回應
{
  "status": "ok",
  "geminiConfigured": true
}
```

---

## 2026-04-14 - 新增 Gemini AI 功能

### 新增檔案

#### `server/routes/ai.ts`
- **POST `/api/ai/hint`** - 使用 Gemini AI 提供智慧提示
  - 接收參數：`puzzle`, `solution`, `row`, `col`
  - 分析當前格子的可能數字
  - 使用 AI 生成教育性提示（不直接給答案）
  - 回傳：`hint`（AI 提示文字）、`possibleNumbers`（可能的數字）、`correctAnswer`（正確答案）

- **POST `/api/ai/analyze`** - 使用 Gemini AI 分析棋盤狀態
  - 接收參數：`puzzle`, `solution`
  - 計算進度百分比和錯誤數量
  - 使用 AI 生成鼓勵性回饋
  - 回傳：`analysis`（AI 分析文字）、`progress`（進度%）、`filledCells`（已填格數）、`mistakes`（錯誤數）

### 修改檔案

#### `server/index.ts`
- 新增 `import aiRoutes from './routes/ai.js'`
- 註冊 AI 路由：`app.use('/api/ai', aiRoutes)`

### 功能特色

1. **智慧提示系統**
   - 不直接給答案，而是提供邏輯性提示
   - 分析該格子的可能數字（基於數獨規則）
   - AI 生成教育性的解題建議

2. **棋盤分析**
   - 即時計算遊戲進度
   - 偵測錯誤數量
   - AI 提供個性化鼓勵和建議

3. **安全性**
   - API key 完全在後端使用
   - 前端只需呼叫 API，無法看到 key
   - 使用 Gemini 2.0 Flash Exp 模型（快速且高效）

### 測試方式

#### 1. 測試提示功能
```bash
curl -X POST http://localhost:3001/api/ai/hint \
  -H "Content-Type: application/json" \
  -d '{
    "puzzle": [[5,3,null,null,7,null,null,null,null],[6,null,null,1,9,5,null,null,null],[null,9,8,null,null,null,null,6,null],[8,null,null,null,6,null,null,null,3],[4,null,null,8,null,3,null,null,1],[7,null,null,null,2,null,null,null,6],[null,6,null,null,null,null,2,8,null],[null,null,null,4,1,9,null,null,5],[null,null,null,null,8,null,null,7,9]],
    "solution": [[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],[8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],[9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]],
    "row": 0,
    "col": 2
  }'
```

#### 2. 測試分析功能
```bash
curl -X POST http://localhost:3001/api/ai/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "puzzle": [[5,3,null,null,7,null,null,null,null],[6,null,null,1,9,5,null,null,null],[null,9,8,null,null,null,null,6,null],[8,null,null,null,6,null,null,null,3],[4,null,null,8,null,3,null,null,1],[7,null,null,null,2,null,null,null,6],[null,6,null,null,null,null,2,8,null],[null,null,null,4,1,9,null,null,5],[null,null,null,null,8,null,null,7,9]],
    "solution": [[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],[8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],[9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]]
  }'
```

### 注意事項

- 需要有效的 `GEMINI_API_KEY` 才能使用 AI 功能
- 使用 `gemini-2.0-flash-exp` 模型（快速且成本較低）
- 錯誤處理完善，API key 未設定時會回傳明確錯誤訊息

---

## 2026-04-14 - 修正 Gemini SDK 套件錯誤

### 問題
- 使用了錯誤的套件 `@google/genai`
- 導致後端啟動失敗：`SyntaxError: The requested module '@google/genai' does not provide an export named 'GoogleGenerativeAI'`

### 修正內容

#### `package.json`
- 移除：`@google/genai` (錯誤的套件)
- 安裝：`@google/generative-ai` (正確的 Google Gemini SDK)

#### `server/routes/ai.ts`
- 修正 import 語句：
  ```typescript
  // 修正前
  import { GoogleGenerativeAI } from '@google/genai';
  
  // 修正後
  import { GoogleGenerativeAI } from '@google/generative-ai';
  ```

### 執行的指令
```bash
npm uninstall @google/genai
npm install @google/generative-ai
```

### 驗證
- TypeScript 編譯無錯誤
- 後端可以正常啟動

---

## 2026-04-14 - 改善 API 驗證與測試工具

### 修改檔案

#### `server/routes/ai.ts`
- **新增 `validateGrid` 函數**：驗證數獨棋盤格式
  - 檢查是否為陣列
  - 檢查是否為 9x9 格式
  - 提供明確的錯誤訊息（指出哪一行有問題）
  
- **改善錯誤處理**：
  - `/api/ai/hint` 端點：
    - 驗證必填欄位（puzzle, solution, row, col）
    - 驗證 row 和 col 範圍（0-8）
    - 驗證棋盤格式（9x9）
    - 提供詳細的錯誤訊息
  
  - `/api/ai/analyze` 端點：
    - 驗證必填欄位（puzzle, solution）
    - 驗證棋盤格式（9x9）
    - 提供詳細的錯誤訊息

### 新增檔案

#### `test-api.sh`
- **自動化測試腳本**，包含 5 個測試案例：
  1. Health Check - 檢查伺服器狀態
  2. 取得數獨題目 - 測試 `/api/puzzle`
  3. AI 提示功能 - 測試 `/api/ai/hint`（完整 9x9 資料）
  4. AI 分析功能 - 測試 `/api/ai/analyze`（完整 9x9 資料）
  5. 錯誤處理 - 測試不完整資料的錯誤訊息

- **使用方式**：
  ```bash
  ./test-api.sh
  ```

- **需求**：
  - `jq` 指令（用於格式化 JSON 輸出）
  - 後端伺服器需在 port 3001 運行

### 改善內容

**修正前：** ❌
- 不驗證資料格式
- 錯誤訊息不明確：`Cannot read properties of undefined (reading '0')`
- 需要手動輸入完整的 curl 指令測試

**修正後：** ✅
- 完整的資料格式驗證
- 明確的錯誤訊息：`puzzle must have exactly 9 rows, got 1`
- 一鍵測試腳本，自動執行所有測試案例

### 錯誤訊息範例

```json
{
  "error": "puzzle must have exactly 9 rows, got 1"
}
```

```json
{
  "error": "puzzle[0] must have exactly 9 columns, got 3"
}
```

```json
{
  "error": "Invalid row or col",
  "details": "row and col must be between 0 and 8"
}
```
