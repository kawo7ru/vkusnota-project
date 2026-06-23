<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db.php';

try {
    $stmt = $pdo->query("SELECT * FROM recipes ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC), JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>