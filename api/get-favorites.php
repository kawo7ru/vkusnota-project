<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode([]);
    exit;
}

$userId = $_SESSION['user_id'];

try {
    $stmt = $pdo->prepare("
        SELECT f.id, f.product_id, p.name, p.price, p.image_url 
        FROM favorites f
        JOIN products p ON f.product_id = p.id
        WHERE f.user_id = ?
    ");
    $stmt->execute([$userId]);
    $favorites = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($favorites);
} catch (Exception $e) {
    echo json_encode([]);
}
?>