<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

try {
    $stmt = $pdo->query("
        SELECT id, full_name, email, phone, created_at 
        FROM users 
        ORDER BY id DESC
    ");
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'users' => $users]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>