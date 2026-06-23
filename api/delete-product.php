<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !$data['id']) {
    echo json_encode(['success' => false, 'error' => 'Не указан ID']);
    exit;
}

try {
    $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $stmt->execute([$data['id']]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>