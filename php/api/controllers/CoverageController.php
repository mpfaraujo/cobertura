<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/Coverage.php';
require_once __DIR__ . '/../utils/response.php';

class CoverageController {
    private $db;
    private $coverage;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->coverage = new Coverage($this->db);
    }

    public function create($user_id) {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['grupo_a']) || !isset($data['fixos_a']) || !isset($data['fixos_b']) || !isset($data['jogos'])) {
            Response::error('Dados incompletos', 400);
        }

        $grupo_a = json_encode($data['grupo_a']);
        $fixos_a = json_encode($data['fixos_a']);
        $fixos_b = json_encode($data['fixos_b']);
        $jogos = json_encode($data['jogos']);

        $coverage_id = $this->coverage->create($user_id, $grupo_a, $fixos_a, $fixos_b, $jogos);

        if (!$coverage_id) {
            Response::error('Erro ao criar cobertura', 500);
        }

        Response::success('Cobertura criada com sucesso', [
            'id' => $coverage_id
        ], 201);
    }

    public function getAll($user_id) {
        $period = $_GET['period'] ?? 'all';
        
        $coverages = $this->coverage->getByUserId($user_id, $period);

        // Decodifica JSON dos campos
        foreach ($coverages as &$cov) {
            $cov['grupo_a'] = json_decode($cov['grupo_a']);
            $cov['fixos_a'] = json_decode($cov['fixos_a']);
            $cov['fixos_b'] = json_decode($cov['fixos_b']);
            $cov['jogos'] = json_decode($cov['jogos']);
        }

        Response::success('Coberturas recuperadas', $coverages);
    }

    public function getOne($id, $user_id) {
        $coverage = $this->coverage->getById($id, $user_id);

        if (!$coverage) {
            Response::error('Cobertura não encontrada', 404);
        }

        // Decodifica JSON dos campos
        $coverage['grupo_a'] = json_decode($coverage['grupo_a']);
        $coverage['fixos_a'] = json_decode($coverage['fixos_a']);
        $coverage['fixos_b'] = json_decode($coverage['fixos_b']);
        $coverage['jogos'] = json_decode($coverage['jogos']);

        Response::success('Cobertura recuperada', $coverage);
    }

    public function update($id, $user_id) {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['grupo_a']) || !isset($data['fixos_a']) || !isset($data['fixos_b']) || !isset($data['jogos'])) {
            Response::error('Dados incompletos', 400);
        }

        $grupo_a = json_encode($data['grupo_a']);
        $fixos_a = json_encode($data['fixos_a']);
        $fixos_b = json_encode($data['fixos_b']);
        $jogos = json_encode($data['jogos']);

        $result = $this->coverage->update($id, $user_id, $grupo_a, $fixos_a, $fixos_b, $jogos);

        if (!$result) {
            Response::error('Erro ao atualizar cobertura', 500);
        }

        Response::success('Cobertura atualizada com sucesso');
    }
}
?>