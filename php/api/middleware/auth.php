<?php
require_once __DIR__ . '/../utils/jwt.php';
require_once __DIR__ . '/../utils/response.php';

class AuthMiddleware {
    public static function authenticate() {
        $headers = getallheaders();
        
        if (!isset($headers['Authorization'])) {
            Response::error('Token não fornecido', 401);
        }

        $auth_header = $headers['Authorization'];
        $token = str_replace('Bearer ', '', $auth_header);

        $payload = JWT::validate($token);

        if (!$payload) {
            Response::error('Token inválido ou expirado', 401);
        }

        return $payload['user_id'];
    }
}
?>