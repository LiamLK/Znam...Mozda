<?php
// Postavke baze. Ako tvoj MySQL ima drugu lozinku/korisnika, promijeni ovdje.
// (XAMPP/MAMP zadano: korisnik root, prazna lozinka.)

$host = "localhost";
$dbname = "znam_mozda";
$username = "root";
$password = "";

$pdo = new PDO(
    "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
    $username,
    $password,
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]
);
