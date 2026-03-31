<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/jwt.php';

class AuthController {
    private $db;
    private $user;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->user = new User($this->db);
    }

    public function register() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['email']) || !isset($data['password'])) {
            Response::error('Email e senha são obrigatórios', 400);
        }

        $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
        $password = $data['password'];

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Email inválido', 400);
        }

        if (strlen($password) < 6) {
            Response::error('Senha deve ter no mínimo 6 caracteres', 400);
        }

        $user_id = $this->user->register($email, $password);

        if (!$user_id) {
            Response::error('Email já cadastrado', 409);
        }

        $token = JWT::encode([
            'user_id' => $user_id,
            'email' => $email,
            'exp' => time() + (30 * 24 * 60 * 60) // 30 dias
        ]);

        Response::success('Usuário registrado com sucesso', [
            'token' => $token,
            'user' => [
                'id' => $user_id,
                'email' => $email
            ]
        ], 201);
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['email']) || !isset($data['password'])) {
            Response::error('Email e senha são obrigatórios', 400);
        }

        $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
        $password = $data['password'];

        $user = $this->user->login($email, $password);

        if (!$user) {
            Response::error('Email ou senha inválidos', 401);
        }

        $token = JWT::encode([
            'user_id' => $user['id'],
            'email' => $user['email'],
            'exp' => time() + (30 * 24 * 60 * 60) // 30 dias
        ]);

        Response::success('Login realizado com sucesso', [
            'token' => $token,
            'user' => $user
        ]);
    }
}
?>