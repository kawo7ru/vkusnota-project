<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$data = json_decode(file_get_contents('php://input'), true);

$title = trim($data['title'] ?? '');
$category = trim($data['category'] ?? '');
$cooking_time = trim($data['cooking_time'] ?? '');
$difficulty = trim($data['difficulty'] ?? '');
$servings = intval($data['servings'] ?? 0);
$description = trim($data['description'] ?? '');
$image_url = trim($data['image_url'] ?? '');
$ingredients = $data['ingredients'] ?? [];
$steps = $data['steps'] ?? [];

if (!$title) {
    echo json_encode(['success' => false, 'error' => 'Введите название рецепта']);
    exit;
}

try {
    $pdo->beginTransaction();
    
    // Добавляем рецепт
    $stmt = $pdo->prepare("
        INSERT INTO recipes (title, category, cooking_time, difficulty, servings, description, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$title, $category, $cooking_time, $difficulty, $servings, $description, $image_url]);
    $recipeId = $pdo->lastInsertId();
    
    // Добавляем ингредиенты
    if (!empty($ingredients)) {
        $stmt = $pdo->prepare("
            INSERT INTO recipe_ingredients (recipe_id, product_id, product_name, amount)
            VALUES (?, ?, ?, ?)
        ");
        foreach ($ingredients as $ing) {
            $product_id = !empty($ing['product_id']) ? intval($ing['product_id']) : null;
            $product_name = trim($ing['product_name'] ?? '');
            $amount = trim($ing['amount'] ?? '');
            
            if ($product_id || $product_name) {
                $stmt->execute([$recipeId, $product_id, $product_name, $amount]);
            }
        }
    }
    
    // Добавляем шаги
    if (!empty($steps)) {
        $stmt = $pdo->prepare("
            INSERT INTO recipe_steps (recipe_id, step_number, title, description)
            VALUES (?, ?, ?, ?)
        ");
        foreach ($steps as $step) {
            $step_number = intval($step['step_number'] ?? 0);
            $step_title = trim($step['title'] ?? '');
            $step_description = trim($step['description'] ?? '');
            
            if ($step_number > 0) {
                $stmt->execute([$recipeId, $step_number, $step_title, $step_description]);
            }
        }
    }
    
    $pdo->commit();
    echo json_encode(['success' => true, 'recipe_id' => $recipeId]);
    
} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>