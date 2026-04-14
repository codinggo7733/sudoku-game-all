#!/bin/bash

# Zen Sudoku API 測試腳本
# 使用方式: ./test-api.sh

BASE_URL="http://localhost:3001"

echo "================================"
echo "Zen Sudoku API 測試"
echo "================================"
echo ""

# 顏色定義
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 測試 1: Health Check
echo -e "${YELLOW}[測試 1] Health Check${NC}"
echo "GET $BASE_URL/api/health"
echo ""
curl -s "$BASE_URL/api/health" | jq '.'
echo ""
echo ""

# 測試 2: 取得數獨題目
echo -e "${YELLOW}[測試 2] 取得數獨題目${NC}"
echo "GET $BASE_URL/api/puzzle"
echo ""
PUZZLE_RESPONSE=$(curl -s "$BASE_URL/api/puzzle")
echo "$PUZZLE_RESPONSE" | jq '.puzzle[0:3]' # 只顯示前 3 行
echo "... (省略其他行)"
echo ""
echo ""

# 測試 3: AI 提示功能
echo -e "${YELLOW}[測試 3] AI 提示功能${NC}"
echo "POST $BASE_URL/api/ai/hint"
echo ""
curl -s -X POST "$BASE_URL/api/ai/hint" \
  -H "Content-Type: application/json" \
  -d '{
    "puzzle": [
      [5,3,null,null,7,null,null,null,null],
      [6,null,null,1,9,5,null,null,null],
      [null,9,8,null,null,null,null,6,null],
      [8,null,null,null,6,null,null,null,3],
      [4,null,null,8,null,3,null,null,1],
      [7,null,null,null,2,null,null,null,6],
      [null,6,null,null,null,null,2,8,null],
      [null,null,null,4,1,9,null,null,5],
      [null,null,null,null,8,null,null,7,9]
    ],
    "solution": [
      [5,3,4,6,7,8,9,1,2],
      [6,7,2,1,9,5,3,4,8],
      [1,9,8,3,4,2,5,6,7],
      [8,5,9,7,6,1,4,2,3],
      [4,2,6,8,5,3,7,9,1],
      [7,1,3,9,2,4,8,5,6],
      [9,6,1,5,3,7,2,8,4],
      [2,8,7,4,1,9,6,3,5],
      [3,4,5,2,8,6,1,7,9]
    ],
    "row": 0,
    "col": 2
  }' | jq '.'
echo ""
echo ""

# 測試 4: AI 分析功能
echo -e "${YELLOW}[測試 4] AI 分析功能${NC}"
echo "POST $BASE_URL/api/ai/analyze"
echo ""
curl -s -X POST "$BASE_URL/api/ai/analyze" \
  -H "Content-Type: application/json" \
  -d '{
    "puzzle": [
      [5,3,null,null,7,null,null,null,null],
      [6,null,null,1,9,5,null,null,null],
      [null,9,8,null,null,null,null,6,null],
      [8,null,null,null,6,null,null,null,3],
      [4,null,null,8,null,3,null,null,1],
      [7,null,null,null,2,null,null,null,6],
      [null,6,null,null,null,null,2,8,null],
      [null,null,null,4,1,9,null,null,5],
      [null,null,null,null,8,null,null,7,9]
    ],
    "solution": [
      [5,3,4,6,7,8,9,1,2],
      [6,7,2,1,9,5,3,4,8],
      [1,9,8,3,4,2,5,6,7],
      [8,5,9,7,6,1,4,2,3],
      [4,2,6,8,5,3,7,9,1],
      [7,1,3,9,2,4,8,5,6],
      [9,6,1,5,3,7,2,8,4],
      [2,8,7,4,1,9,6,3,5],
      [3,4,5,2,8,6,1,7,9]
    ]
  }' | jq '.'
echo ""
echo ""

# 測試 5: 錯誤處理 - 不完整的資料
echo -e "${YELLOW}[測試 5] 錯誤處理 - 不完整的資料${NC}"
echo "POST $BASE_URL/api/ai/hint (只有 1 行資料)"
echo ""
curl -s -X POST "$BASE_URL/api/ai/hint" \
  -H "Content-Type: application/json" \
  -d '{
    "puzzle": [[5,3,null]],
    "solution": [[5,3,4]],
    "row": 0,
    "col": 2
  }' | jq '.'
echo ""
echo ""

echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}測試完成！${NC}"
echo -e "${GREEN}================================${NC}"
