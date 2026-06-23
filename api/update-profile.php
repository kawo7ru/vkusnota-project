<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$full_name = trim($data['full_name'] ?? '');
$phone = trim($data['phone'] ?? '');

$stmt = $pdo->prepare("UPDATE users SET full_name = ?, phone = ? WHERE id = ?");
$stmt->execute([$full_name, $phone, $_SESSION['user_id']]);

$_SESSION['user_name'] = $full_name;

echo json_encode(['success' => true]);
?>