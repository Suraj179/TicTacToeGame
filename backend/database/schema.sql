-- =====================================================================
--  Tic Tac Toe  ·  MySQL schema
-- ---------------------------------------------------------------------
--  Run this once to create the database and tables:
--      mysql -u root -p < backend/database/schema.sql
--  (or paste the contents into MySQL Workbench / phpMyAdmin and run)
-- =====================================================================

-- Create the database if it does not already exist, then switch to it.
CREATE DATABASE IF NOT EXISTS tictactoe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tictactoe;

-- ---------------------------------------------------------------------
--  users
--  One row per player. The username is unique so we never store the
--  same player twice — on "register" we either insert or fetch.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50) UNIQUE NOT NULL,
    wins        INT DEFAULT 0,
    losses      INT DEFAULT 0,
    draws       INT DEFAULT 0,
    total_score INT DEFAULT 0,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
--  matches
--  One row per finished game. Linked to a user via a foreign key so
--  we can build a per-player match history and aggregate stats.
--  ON DELETE CASCADE: if a user is removed, their matches go too.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS matches (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT,
    difficulty  ENUM('easy','intermediate','expert'),
    result      ENUM('win','loss','draw'),
    played_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Helpful index for the match-history lookup (GET /api/matches/:username).
CREATE INDEX idx_matches_user ON matches (user_id, played_at);
