<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !$data['id']) {
    echo json_encode(['success' => false, 'error' => 'Не указан ID']);
    exit;
}

try {
    $pdo->beginTransaction();
    
    $pdo->prepare("DELETE FROM recipe_ingredients WHERE recipe_id = ?")->execute([$data['id']]);
    $pdo->prepare("DELETE FROM recipe_steps WHERE recipe_id = ?")->execute([$data['id']]);
    
    $pdo->prepare("DELETE FROM recipes WHERE id = ?")->execute([$data['id']]);
    
    $pdo->commit();
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>