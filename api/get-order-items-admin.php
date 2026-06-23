<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

try {
    $stmt = $pdo->prepare("
        SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price, oi.product_name,
               COALESCE(u.full_name, u.email) as user_name
        FROM order_items oi
        LEFT JOIN orders o ON oi.order_id = o.id
        LEFT JOIN users u ON o.user_id = u.id
        ORDER BY oi.order_id DESC, oi.id
    ");
    $stmt->execute();
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'items' => $items]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>