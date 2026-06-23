<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

try {
    // Популярные товары
    $stmt = $pdo->prepare("
        SELECT hb.*, p.name, p.price, p.image_url 
        FROM homepage_blocks hb 
        LEFT JOIN products p ON hb.product_id = p.id 
        WHERE hb.block_type = 'popular' AND hb.is_active = TRUE 
        ORDER BY hb.position
    ");
    $stmt->execute();
    $popular = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Новинки
    $stmt = $pdo->prepare("
        SELECT hb.*, p.name, p.price, p.image_url 
        FROM homepage_blocks hb 
        LEFT JOIN products p ON hb.product_id = p.id 
        WHERE hb.block_type = 'new' AND hb.is_active = TRUE 
        ORDER BY hb.position
    ");
    $stmt->execute();
    $new = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Акции
    $stmt = $pdo->prepare("
        SELECT * FROM homepage_blocks 
        WHERE block_type = 'discount' AND is_active = TRUE 
        ORDER BY position
    ");
    $stmt->execute();
    $discounts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'popular' => $popular,
        'new' => $new,
        'discounts' => $discounts
    ]);
} catch (PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>