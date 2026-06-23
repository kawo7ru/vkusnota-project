<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';

$viewId = $_GET['view'] ?? null;
$param = $_GET['param'] ?? '';

try {
    switch ($viewId) {
        case 1:
            $stmt = $pdo->query("
                SELECT p.id, p.name, p.price, p.weight, c.name as category_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                ORDER BY p.name
            ");
            $stmt->execute();
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;
            
        case 2:
            if (!$param) {
                echo json_encode(['success' => false, 'error' => 'Выберите категорию']);
                exit;
            }
            $stmt = $pdo->prepare("
                SELECT p.id, p.name, p.price, p.weight, c.name as category_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                WHERE c.name LIKE :param
                ORDER BY p.name
            ");
            $stmt->execute([':param' => '%' . $param . '%']);
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;
            
        case 3:
            if (!$param) {
                echo json_encode(['success' => false, 'error' => 'Введите страну']);
                exit;
            }
            $stmt = $pdo->prepare("
                SELECT id, name, price, origin, weight
                FROM products
                WHERE origin LIKE :param
                ORDER BY name
            ");
            $stmt->execute([':param' => '%' . $param . '%']);
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;
            
        case 4:
            if (!$param) {
                echo json_encode(['success' => false, 'error' => 'Введите название кухни']);
                exit;
            }
            $stmt = $pdo->prepare("
                SELECT id, name, price, description
                FROM products
                WHERE description LIKE :param1 OR name LIKE :param2
                ORDER BY name
            ");
            $stmt->execute([
                ':param1' => '%' . $param . '%',
                ':param2' => '%' . $param . '%'
            ]);
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;
            
        case 5:
            $stmt = $pdo->query("
                SELECT o.id, o.total_amount, o.status, o.created_at,
                       COALESCE(u.full_name, u.email) as user_name
                FROM orders o
                LEFT JOIN users u ON o.user_id = u.id
                WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                ORDER BY o.created_at DESC
            ");
            $stmt->execute();
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;
            
        default:
            echo json_encode(['success' => false, 'error' => 'Неверный номер представления']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>