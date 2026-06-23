<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !$data['id']) {
    echo json_encode(['success' => false, 'error' => 'Не указан ID товара']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        UPDATE products 
        SET name=?, price=?, weight=?, origin=?, packaging=?, composition=?, shelf_life=?, image_url=?, category_id=?, description=?
        WHERE id=?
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
        $data['description'] ?? '',
        $data['id']
    ]);

    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>