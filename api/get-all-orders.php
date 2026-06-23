<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

try {

    header('Content-Type: application/json');
    require_once __DIR__ . '/../config.php';

    $stmt = $pdo->prepare("
        SELECT o.*, u.full_name as user_name, u.email as user_email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
    ");
    $stmt->execute();
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($orders as &$order) {
        $stmt = $pdo->prepare("
            SELECT product_name, quantity, price 
            FROM order_items 
            WHERE order_id = ?
        ");
        $stmt->execute([$order['id']]);
        $order['items'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    echo json_encode(['success' => true, 'orders' => $orders]);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>