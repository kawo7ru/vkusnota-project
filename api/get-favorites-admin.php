<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

try {
    $stmt = $pdo->prepare("
        SELECT f.id, f.user_id, f.product_id, 
               COALESCE(u.full_name, u.email) as user_name,
               p.name as product_name
        FROM favorites f
        LEFT JOIN users u ON f.user_id = u.id
        LEFT JOIN products p ON f.product_id = p.id
        ORDER BY f.id DESC
    ");
    $stmt->execute();
    $favorites = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'favorites' => $favorites]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>