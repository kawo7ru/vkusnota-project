<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$data = json_decode(file_get_contents('php://input'), true);

$rating = $data['rating'] ?? null;
$comment = $data['comment'] ?? null;
$productId = $data['product_id'] ?? null;

if (!$rating || !$comment || !$productId) {
    echo json_encode(['success' => false, 'error' => 'Заполните все поля']);
    exit;
}

$userId = $_SESSION['user_id'] ?? null;

try {
    $stmt = $pdo->prepare("
        INSERT INTO reviews (user_id, product_id, rating, comment, created_at) 
        VALUES (?, ?, ?, ?, NOW())
    ");
    $stmt->execute([$userId, $productId, $rating, $comment]);
    
    echo json_encode(['success' => true]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>