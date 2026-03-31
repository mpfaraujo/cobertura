<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    echo json_encode(['method' => 'OPTIONS', 'status' => 'ok']);
    exit();
}

echo json_encode(['method' => $_SERVER['REQUEST_METHOD'], 'status' => 'ok']);
?>