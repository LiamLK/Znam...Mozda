<?php
// Vraća nasumična pitanja iz baze kao JSON.
// Točan i netočni odgovori miješaju se nasumično, pa je točan odgovor svaki put na drugom mjestu (A/B/C/D).
ini_set("display_errors", "0");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Pragma: no-cache");

function fail(int $code, string $msg): void {
    http_response_code($code);
    echo json_encode(["error" => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

$dbFile = dirname(__DIR__) . "/config/db.php";
if (!is_file($dbFile)) {
    fail(500, "Nedostaje datoteka config/db.php (kopiraj config/db.example.php u config/db.php).");
}

$general = ($_GET["mode"] ?? "") === "general";
$category = isset($_GET["category"]) ? trim((string)$_GET["category"]) : "";
$difficulty = isset($_GET["difficulty"]) ? trim((string)$_GET["difficulty"]) : "";

if (!$general) {
    if (!preg_match('/^[a-z0-9-]{1,50}$/', $category) || !in_array($difficulty, ["easy", "medium", "hard"], true)) {
        fail(400, "Neispravan odabir kategorije ili težine.");
    }
}

try {
    require $dbFile;
    if (!isset($pdo) || !($pdo instanceof PDO)) {
        fail(500, "Neispravna konfiguracija u config/db.php.");
    }

    if ($general) {
        // Opće znanje: pitanja iz svih kategorija i težina
        $stmt = $pdo->query(
            "SELECT id, question_text, image_url, correct_answer, wrong_1, wrong_2, wrong_3
             FROM questions
             ORDER BY RAND()
             LIMIT 100"
        );
    } else {
        // Najviše 10 nasumičnih pitanja iz odabrane kategorije i težine
        $stmt = $pdo->prepare(
            "SELECT id, question_text, image_url, correct_answer, wrong_1, wrong_2, wrong_3
             FROM questions
             WHERE category = ? AND difficulty = ?
             ORDER BY RAND()
             LIMIT 10"
        );
        $stmt->execute([$category, $difficulty]);
    }

    $out = [];
    foreach ($stmt->fetchAll() as $r) {
        $answers = [
            ["t" => (string)$r["correct_answer"], "ok" => true],
            ["t" => (string)$r["wrong_1"], "ok" => false],
            ["t" => (string)$r["wrong_2"], "ok" => false],
            ["t" => (string)$r["wrong_3"], "ok" => false],
        ];
        shuffle($answers);

        $correct = 0;
        foreach ($answers as $i => $a) {
            if ($a["ok"]) {
                $correct = $i;
                break;
            }
        }

        $out[] = [
            "id"       => (int)$r["id"],
            "question" => (string)$r["question_text"],
            "image"    => (string)($r["image_url"] ?? ""),
            "answers"  => array_column($answers, "t"),
            "correct"  => $correct,
        ];
    }

    $json = json_encode($out, JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        fail(500, "Greška pri slanju pitanja (neispravni znakovi u bazi).");
    }
    echo $json;
} catch (Throwable $e) {
    error_log("questions.php: " . $e->getMessage());
    fail(500, "Greška baze podataka. Provjeri config/db.php i je li uvezen database/schema.sql.");
}
