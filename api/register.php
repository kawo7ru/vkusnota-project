<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$data = json_decode(file_get_contents('php://input'), true);

$full_name = trim($data['full_name'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$password = $data['password'] ?? '';

if (!$full_name || !$email || !$password) {
    echo json_encode(['success' => false, 'error' => 'Заполните обязательные поля']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'error' => 'Неверный формат email']);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode(['success' => false, 'error' => 'Пароль минимум 6 символов']);
    exit;
}

$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'error' => 'Email уже зарегистрирован']);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("INSERT INTO users (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)");
$stmt->execute([$full_name, $email, $phone, $hashedPassword]);

$_SESSION['user_id'] = $pdo->lastInsertId();
$_SESSION['user_name'] = $full_name;
$_SESSION['user_email'] = $email;

echo json_encode(['success' => true, 'user' => [
    'id' => $_SESSION['user_id'],
    'name' => $full_name,
    'email' => $email
]]);
?>