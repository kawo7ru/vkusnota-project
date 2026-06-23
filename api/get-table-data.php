<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$table = $_GET['table'] ?? '';

$allowed_tables = ['users', 'categories', 'products', 'cart', 'favorites', 'orders', 'order_items', 'reviews', 'recipes', 'recipe_ingredients', 'recipe_steps', 'homepage_blocks'];

if (!in_array($table, $allowed_tables)) {
    echo json_encode(['success' => false, 'error' => 'Недопустимая таблица']);
    exit;
}

try {
    $stmt = $pdo->query("SELECT * FROM `$table` ORDER BY id DESC");
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode(['success' => true, 'data' => $data]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>