<?php
date_default_timezone_set('America/Sao_Paulo');

// Reutiliza a configuração do banco da API
require_once __DIR__ . '/../api/config/database.php';

$database = new Database();
$conn = $database->getConnection();
?>
