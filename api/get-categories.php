<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db.php';

$stmt = $pdo->query("SELECT * FROM categories ORDER BY name");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC), JSON_UNESCAPED_UNICODE);
?>