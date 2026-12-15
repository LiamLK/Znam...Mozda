CREATE DATABASE IF NOT EXISTS znam_mozda
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE znam_mozda;

DROP TABLE IF EXISTS questions;
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,      -- npr. matematika, biologija, filmovi
    difficulty VARCHAR(20) NOT NULL,    -- easy / medium / hard
    question_text VARCHAR(500) NOT NULL,
    image_url VARCHAR(255) DEFAULT '',
    correct_answer VARCHAR(255) NOT NULL,
    wrong_1 VARCHAR(255) NOT NULL,
    wrong_2 VARCHAR(255) NOT NULL,
    wrong_3 VARCHAR(255) NOT NULL,
    INDEX idx_cat_diff (category, difficulty)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Početni testni podaci 
INSERT INTO questions (category, difficulty, question_text, image_url, correct_answer, wrong_1, wrong_2, wrong_3) VALUES
('matematika', 'easy', 'Koliko iznosi 7 × 8?', '', '56', '54', '64', '48'),
('matematika', 'easy', 'Koji je sljedeći broj u nizu: 2, 4, 8, 16, ...?', '', '32', '24', '30', '20'),
('geografija', 'easy', 'Koji je glavni grad Hrvatske?', '', 'Zagreb', 'Split', 'Rijeka', 'Osijek'),
('geografija', 'easy', 'Na kojem se kontinentu nalazi rijeka Nil?', '', 'Afrika', 'Azija', 'Južna Amerika', 'Europa'),
('biologija', 'easy', 'Koji organ pumpa krv kroz ljudsko tijelo?', '', 'Srce', 'Pluća', 'Jetra', 'Bubreg'),
('kemija', 'easy', 'Koji je kemijski simbol za vodu?', '', 'H2O', 'CO2', 'O2', 'NaCl'),
('povijest', 'easy', 'Koje je godine počeo Prvi svjetski rat?', '', '1914.', '1918.', '1939.', '1912.'),
('tehnologija', 'easy', 'Što znači kratica CPU?', '', 'Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Core Processing User'),
('informatika', 'easy', 'Koji se brojevni sustav sastoji samo od 0 i 1?', '', 'Binarni', 'Dekadski', 'Heksadekadski', 'Oktalni'),
('znanost', 'easy', 'Koji je planet najbliži Suncu?', '', 'Merkur', 'Venera', 'Mars', 'Zemlja'),
('filmovi', 'easy', 'Tko je režirao film Titanic (1997.)?', '', 'James Cameron', 'Steven Spielberg', 'Christopher Nolan', 'Ridley Scott'),
('glazba', 'easy', 'Koja je glazbena grupa objavila album The Dark Side of the Moon?', '', 'Pink Floyd', 'Led Zeppelin', 'The Beatles', 'Queen'),
('sport', 'easy', 'Koliko igrača jedne momčadi je na terenu u nogometu?', '', '11', '10', '9', '12'),
('videoigre', 'easy', 'Tko je glavni lik u serijalu igara Super Mario?', '', 'Mario', 'Link', 'Sonic', 'Crash');
