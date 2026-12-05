<?php
// Sprema rezultat odigranog kviza u tablicu quiz_attempts.
ini_set("display_errors", "0");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(["error" => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    fail(405, "Dozvoljen je samo POST.");
}

$in = json_decode(file_get_contents("php://input"), true);
if (!is_array($in)) {
    fail(400, "Neispravni podaci.");
}

$category = isset($in["category"]) ? (string)$in["category"] : "";
$difficulty = isset($in["difficulty"]) ? (string)$in["difficulty"] : "";
$score = isset($in["score"]) ? $in["score"] : null;
$total = isset($in["total"]) ? $in["total"] : null;

if (!preg_match('/^[a-z0-9-]{1,50}$/', $category)
    || !in_array($difficulty, ["easy", "medium", "hard"], true)
    || !is_int($score) || !is_int($total)
    || $total < 1 || $total > 100 || $score < 0 || $score > $total) {
    fail(400, "Neispravni podaci.");
}

try {
    require __DIR__ . "/config/db.php";
    $stmt = $pdo->prepare("INSERT INTO quiz_attempts (category, difficulty, score, total_questions) VALUES (?, ?, ?, ?)");
    $stmt->execute([$category, $difficulty, $score, $total]);
    echo json_encode(["ok" => true]);
} catch (Throwable $e) {
    error_log("save_attempt.php: " . $e->getMessage());
    fail(500, "Rezultat nije spremljen.");
}
