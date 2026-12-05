CREATE DATABASE IF NOT EXISTS znam_mozda CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE znam_mozda;

-- Pažnja: briše staru tablicu pitanja (nova ima drugačiju strukturu)
DROP TABLE IF EXISTS questions;
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,      -- npr. matematika, biologija, filmska-industrija
    difficulty VARCHAR(20) NOT NULL,    -- easy / medium / hard
    question_text VARCHAR(500) NOT NULL,
    image_url VARCHAR(255) DEFAULT '',
    correct_answer VARCHAR(255) NOT NULL,
    wrong_1 VARCHAR(255) NOT NULL,
    wrong_2 VARCHAR(255) NOT NULL,
    wrong_3 VARCHAR(255) NOT NULL,
    INDEX idx_cat_diff (category, difficulty)
) CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
