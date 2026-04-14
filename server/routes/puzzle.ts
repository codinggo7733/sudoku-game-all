import express from 'express';
import { generatePuzzle } from '../lib/sudoku.js';

const router = express.Router();

router.get('/puzzle', (req, res) => {
  try {
    const { puzzle, solution } = generatePuzzle();
    res.json({ puzzle, solution });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate puzzle' });
  }
});

export default router;
