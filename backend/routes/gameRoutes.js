/**
 * routes/gameRoutes.js
 * ---------------------------------------------------------------------
 * Maps game-related URLs to controller functions.
 */
const express = require('express');
const router = express.Router();

const GameController = require('../controllers/gameController');
const { validateGameResult } = require('../middleware/validate');

// Record a finished game (logs match + updates stats).
router.post('/game/result', validateGameResult, GameController.recordResult);

// Leaderboard of top players.
router.get('/leaderboard', GameController.leaderboard);

// One player's recent match history.
router.get('/matches/:username', GameController.matchHistory);

module.exports = router;
