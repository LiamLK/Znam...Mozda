<?php
// Vraća nasumična pitanja iz baze kao JSON.
// Točan i netočni odgovori miješaju se nasumično, pa je točan odgovor svaki put na drugom mjestu (A/B/C/D).
ini_set("display_errors", "0");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Pragma: no-cache");

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(["error" => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

$dbFile = __DIR__ . "/config/db.php";
if (!is_file($dbFile)) {
    fail(500, "Nedostaje datoteka config/db.php (kopiraj config/db.example.php u config/db.php).");
}

$general = (isset($_GET["mode"]) ? $_GET["mode"] : "") === "general";
$category = isset($_GET["category"]) ? (string)$_GET["category"] : "";
$difficulty = isset($_GET["difficulty"]) ? (string)$_GET["difficulty"] : "";

if (!$general) {
    if (!preg_match('/^[a-z0-9-]{1,50}$/', $category) || !in_array($difficulty, ["easy", "medium", "hard"], true)) {
        fail(400, "Neispravan odabir kategorije ili težine.");
    }
}

try {
    require $dbFile;
    if ($general) {
        // Opće znanje: pitanja iz svih kategorija i težina
        $stmt = $pdo->query("SELECT * FROM questions ORDER BY RAND() LIMIT 100");
    } else {
        // Uvijek najviše 10 nasumičnih pitanja iz odabrane kategorije i težine
        $stmt = $pdo->prepare("SELECT * FROM questions WHERE category = ? AND difficulty = ? ORDER BY RAND() LIMIT 10");
        $stmt->execute([$category, $difficulty]);
    }
    $out = [];
    foreach ($stmt->fetchAll() as $r) {
        $answers = [
            ["t" => $r["correct_answer"], "ok" => true],
            ["t" => $r["wrong_1"], "ok" => false],
            ["t" => $r["wrong_2"], "ok" => false],
            ["t" => $r["wrong_3"], "ok" => false],
        ];
        shuffle($answers);
        $correct = 0;
        foreach ($answers as $i => $a) {
            if ($a["ok"]) { $correct = $i; }
        }
        $out[] = [
            "id" => (int)$r["id"],
            "question" => $r["question_text"],
            "image" => (string)$r["image_url"],
            "answers" => array_column($answers, "t"),
            "correct" => $correct,
        ];
    }
    $json = json_encode($out, JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        fail(500, "Greška pri slanju pitanja (neispravni znakovi u bazi).");
    }
    echo $json;
} catch (Throwable $e) {
    error_log("questions.php: " . $e->getMessage());
    fail(500, "Greška baze podataka. Provjeri config/db.php i jesu li uvezeni schema.sql i pitanja/matematika_easy.sql.");
}
