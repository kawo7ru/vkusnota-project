<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$query = trim($_GET['q'] ?? '');

if (strlen($query) < 2) {
    echo json_encode(['products' => [], 'recipes' => []]);
    exit;
}

try {
    $searchTerm = '%' . $query . '%';
    
    $stmt = $pdo->prepare("
        SELECT id, name, price, image_url, category_id
        FROM products
        WHERE name COLLATE utf8mb4_unicode_ci LIKE :query1 
           OR description COLLATE utf8mb4_unicode_ci LIKE :query2
        ORDER BY name
        LIMIT 8
    ");
    $stmt->execute([
        ':query1' => $searchTerm,
        ':query2' => $searchTerm
    ]);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Поиск рецептов
    $stmt = $pdo->prepare("
        SELECT id, title, cooking_time, difficulty, image_url, category
        FROM recipes
        WHERE title COLLATE utf8mb4_unicode_ci LIKE :query3 
           OR description COLLATE utf8mb4_unicode_ci LIKE :query4
        ORDER BY title
        LIMIT 8
    ");
    $stmt->execute([
        ':query3' => $searchTerm,
        ':query4' => $searchTerm
    ]);
    $recipes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'products' => $products,
        'recipes' => $recipes
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'products' => [], 
        'recipes' => [],
        'error' => $e->getMessage()
    ]);
}
?>