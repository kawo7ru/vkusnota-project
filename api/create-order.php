<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$items = $data['items'] ?? [];
$totalAmount = $data['total_amount'] ?? 0;

if (empty($items)) {
    echo json_encode(['success' => false, 'error' => 'Корзина пуста']);
    exit;
}

$userId = $_SESSION['user_id'];

try {
    $pdo->beginTransaction();
    
    $stmt = $pdo->prepare("
        INSERT INTO orders (user_id, total_amount, status, created_at) 
        VALUES (?, ?, 'pending', NOW())
    ");
    $stmt->execute([$userId, $totalAmount]);
    
    $orderId = $pdo->lastInsertId();
    
    foreach ($items as $item) {
        $stmt = $pdo->prepare("
            INSERT INTO order_items (order_id, product_id, quantity, price) 
            VALUES (?, ?, ?, ?)
        ");
        $stmt->execute([
            $orderId, 
            $item['product_id'], 
            $item['quantity'], 
            $item['price']
        ]);
    }
    
    $stmt = $pdo->prepare("DELETE FROM cart WHERE user_id = ?");
    $stmt->execute([$userId]);
    
    $pdo->commit();
    
    echo json_encode(['success' => true, 'order_id' => $orderId]);
} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>