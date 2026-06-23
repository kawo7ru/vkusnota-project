<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$data = json_decode(file_get_contents('php://input'), true);
$action = $data['action'] ?? null;

if ($action === 'update_block') {
    $id = $data['id'];
    $title = $data['title'] ?? null;
    $description = $data['description'] ?? null;
    $promocode = $data['promocode'] ?? null;
    $button_text = $data['button_text'] ?? null;
    $button_link = $data['button_link'] ?? null;
    $product_id = $data['product_id'] ?? null;
    $is_active = $data['is_active'] ?? 1;
    
    $stmt = $pdo->prepare("
        UPDATE homepage_blocks 
        SET title = ?, description = ?, promocode = ?, 
            button_text = ?, button_link = ?, product_id = ?, is_active = ?
        WHERE id = ?
    ");
    
    $stmt->execute([
        $title, $description, $promocode, 
        $button_text, $button_link, $product_id, $is_active, $id
    ]);
    
    echo json_encode(['success' => true]);
    
} elseif ($action === 'change_product') {
    $blockId = $data['block_id'];
    $productId = $data['product_id'];
    
    $stmt = $pdo->prepare("UPDATE homepage_blocks SET product_id = ? WHERE id = ?");
    $stmt->execute([$productId, $blockId]);
    
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'error' => 'Неверное действие']);
}
?>