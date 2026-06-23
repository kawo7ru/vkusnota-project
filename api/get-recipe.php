<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$id = intval($_GET['id'] ?? 0);

try {
    $stmt = $pdo->prepare("SELECT * FROM recipes WHERE id = ?");
    $stmt->execute([$id]);
    $recipe = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$recipe) {
        echo json_encode(['error' => 'Рецепт не найден']);
        exit;
    }
    
    $stmt = $pdo->prepare("
        SELECT id, product_id, product_name, amount 
        FROM recipe_ingredients 
        WHERE recipe_id = ?
        ORDER BY id
    ");
    $stmt->execute([$id]);
    $recipe['ingredients'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $stmt = $pdo->prepare("
        SELECT id, step_number, title, description 
        FROM recipe_steps 
        WHERE recipe_id = ?
        ORDER BY step_number
    ");
    $stmt->execute([$id]);
    $recipe['steps'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($recipe);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>