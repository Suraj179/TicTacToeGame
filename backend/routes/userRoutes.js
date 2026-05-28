/**
 * routes/userRoutes.js
 * ---------------------------------------------------------------------
 * Maps user-related URLs to controller functions. Validation middleware
 * runs before the controller where needed.
 */
const express = require('express');
const router = express.Router();

const UserController = require('../controllers/userController');
const { validateRegister } = require('../middleware/validate');

// Register (or fetch existing) a player.
router.post('/register', validateRegister, UserController.register);

// Look up one player's stats.
router.get('/player/:username', UserController.getPlayer);

// Reset one player's stats to zero.
router.post('/player/:username/reset', UserController.resetStats);

module.exports = router;
