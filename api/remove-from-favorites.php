<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$productId = $data['product_id'] ?? null;

if (!$productId) {
    echo json_encode(['success' => false, 'error' => 'Нет ID товара']);
    exit;
}

$stmt = $pdo->prepare("DELETE FROM favorites WHERE user_id = ? AND product_id = ?");
$stmt->execute([$_SESSION['user_id'], $productId]);

echo json_encode(['success' => true]);
?>