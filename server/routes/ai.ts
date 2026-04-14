import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Initialize Gemini AI
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(apiKey);
};

// Validate 9x9 Sudoku grid
const validateGrid = (grid: any, fieldName: string): boolean => {
  if (!Array.isArray(grid)) {
    throw new Error(`${fieldName} must be an array`);
  }
  if (grid.length !== 9) {
    throw new Error(`${fieldName} must have exactly 9 rows, got ${grid.length}`);
  }
  for (let i = 0; i < 9; i++) {
    if (!Array.isArray(grid[i])) {
      throw new Error(`${fieldName}[${i}] must be an array`);
    }
    if (grid[i].length !== 9) {
      throw new Error(`${fieldName}[${i}] must have exactly 9 columns, got ${grid[i].length}`);
    }
  }
  return true;
};

// Get hint for a specific cell
router.post('/hint', async (req, res) => {
  try {
    const { puzzle, solution, row, col } = req.body;

    // Validate required fields
    if (!puzzle || !solution || row === undefined || col === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['puzzle', 'solution', 'row', 'col']
      });
    }

    // Validate grids
    try {
      validateGrid(puzzle, 'puzzle');
      validateGrid(solution, 'solution');
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }

    // Validate row and col
    if (row < 0 || row > 8 || col < 0 || col > 8) {
      return res.status(400).json({ 
        error: 'Invalid row or col',
        details: 'row and col must be between 0 and 8'
      });
    }

    // Validate that the cell is empty
    if (puzzle[row][col] !== null) {
      return res.status(400).json({ error: 'Cell already has a value' });
    }

    const correctAnswer = solution[row][col];
    
    // Get possible numbers for this cell based on Sudoku rules
    const usedInRow = new Set(puzzle[row].filter((n: number | null) => n !== null));
    const usedInCol = new Set(puzzle.map((r: any[]) => r[col]).filter((n: number | null) => n !== null));
    
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    const usedInBox = new Set();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const val = puzzle[boxRow + i][boxCol + j];
        if (val !== null) usedInBox.add(val);
      }
    }

    const allUsed = new Set([...usedInRow, ...usedInCol, ...usedInBox]);
    const possibleNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !allUsed.has(n));

    // Generate AI hint
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const prompt = `You are a Sudoku teacher. A player is stuck on row ${row + 1}, column ${col + 1}.
The correct answer is ${correctAnswer}.
The possible numbers for this cell based on Sudoku rules are: ${possibleNumbers.join(', ')}.

Give a helpful, educational hint (not the direct answer) in 1-2 sentences. Be encouraging and explain the logic.`;

    const result = await model.generateContent(prompt);
    const hint = result.response.text();

    res.json({
      hint,
      possibleNumbers,
      correctAnswer
    });
  } catch (error: any) {
    console.error('AI hint error:', error);
    res.status(500).json({ 
      error: 'Failed to generate hint',
      details: error.message 
    });
  }
});

// Analyze the current board state
router.post('/analyze', async (req, res) => {
  try {
    const { puzzle, solution } = req.body;

    // Validate required fields
    if (!puzzle || !solution) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['puzzle', 'solution']
      });
    }

    // Validate grids
    try {
      validateGrid(puzzle, 'puzzle');
      validateGrid(solution, 'solution');
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }

    // Count filled cells and mistakes
    let filledCells = 0;
    let mistakes = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (puzzle[r][c] !== null) {
          filledCells++;
          if (puzzle[r][c] !== solution[r][c]) {
            mistakes++;
          }
        }
      }
    }

    const progress = Math.round((filledCells / 81) * 100);

    // Generate AI analysis
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const prompt = `You are a Sudoku coach. Analyze this game state:
- Progress: ${progress}% complete (${filledCells}/81 cells filled)
- Mistakes: ${mistakes}

Give encouraging feedback in 1-2 sentences. If there are mistakes, gently suggest reviewing the board. If progress is good, motivate them to continue.`;

    const result = await model.generateContent(prompt);
    const analysis = result.response.text();

    res.json({
      analysis,
      progress,
      filledCells,
      mistakes
    });
  } catch (error: any) {
    console.error('AI analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze board',
      details: error.message 
    });
  }
});

export default router;
