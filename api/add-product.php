<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !$data['name'] || !$data['price']) {
    echo json_encode(['success' => false, 'error' => 'Заполните название и цену']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO products (name, price, weight, origin, packaging, composition, shelf_life, image_url, category_id, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $data['name'],
        $data['price'],
        $data['weight'] ?? '',
        $data['origin'] ?? '',
        $data['packaging'] ?? '',
        $data['composition'] ?? '',
        $data['shelf_life'] ?? '',
        $data['image_url'] ?? '',
        $data['category_id'] ?? null,
        $data['description'] ?? ''
    ]);

    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>