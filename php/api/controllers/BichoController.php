<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/Bicho.php';
require_once __DIR__ . '/../utils/response.php';

class BichoController {
    private $db;
    private $bicho;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->bicho = new Bicho($this->db);
    }

    public function getByData($data) {
        // Valida formato da data
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
            Response::error('Data inválida. Use o formato YYYY-MM-DD', 400);
        }

        $resultados = $this->bicho->getByData($data);

        if (empty($resultados)) {
            Response::error('Nenhum resultado encontrado para esta data', 404);
        }

        // Organiza por tipo de sorteio
        $organizados = [];
        foreach ($resultados as $resultado) {
            $tipo = $resultado['tipo_sorteio'];
            if (!isset($organizados[$tipo])) {
                $organizados[$tipo] = [];
            }
            $organizados[$tipo][] = [
                'premio' => $resultado['premio'],
                'milhar' => $resultado['milhar'],
                'grupo' => $resultado['grupo']
            ];
        }

        Response::success('Resultados encontrados', [
            'data' => $data,
            'sorteios' => $organizados
        ]);
    }

    public function getHoje() {
        $resultados = $this->bicho->getHoje();

        if (empty($resultados)) {
            Response::error('Nenhum resultado encontrado para hoje', 404);
        }

        // Organiza por tipo de sorteio
        $organizados = [];
        foreach ($resultados as $resultado) {
            $tipo = $resultado['tipo_sorteio'];
            if (!isset($organizados[$tipo])) {
                $organizados[$tipo] = [];
            }
            $organizados[$tipo][] = [
                'premio' => $resultado['premio'],
                'milhar' => $resultado['milhar'],
                'grupo' => $resultado['grupo']
            ];
        }

        Response::success('Resultados de hoje', [
            'data' => date('Y-m-d'),
            'sorteios' => $organizados
        ]);
    }

    public function getDezenasByData($data) {
    // Valida formato da data
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
        Response::error('Data inválida. Use o formato YYYY-MM-DD', 400);
    }

    $dezenas = $this->bicho->getDezenasByData($data);

    if (empty($dezenas)) {
        Response::error('Nenhuma dezena encontrada para esta data', 404);
    }

    Response::success('Dezenas extraídas', [
        'data' => $data,
        'total' => count($dezenas),
        'dezenas' => $dezenas
    ]);
}
    public function getDezenasSemana($dataSegunda) {
        // Valida formato da data
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataSegunda)) {
            Response::error('Data inválida. Use o formato YYYY-MM-DD', 400);
        }
    
        try {
            $dezenas = $this->bicho->getDezenasSemana($dataSegunda);
    
            if (empty($dezenas)) {
                Response::error('Nenhuma dezena encontrada para esta semana', 404);
            }
    
            Response::success('Dezenas da semana extraídas', [
                'segunda' => $dataSegunda,
                'domingo' => date('Y-m-d', strtotime($dataSegunda . ' +6 days')),
                'total' => count($dezenas),
                'dezenas' => $dezenas
            ]);
        } catch (Exception $e) {
            Response::error($e->getMessage(), 400);
        }
    }
    public function getDezenasDaRodada() {
    // Calcula a segunda-feira da semana atual
    $hoje = new DateTime();
    $diaSemana = $hoje->format('N'); // 1=segunda, 7=domingo
    $diasParaSegunda = $diaSemana - 1;
    $segunda = clone $hoje;
    $segunda->modify("-{$diasParaSegunda} days");
    
    $dataInicio = $segunda->format('Y-m-d');
    $dataFim = $hoje->format('Y-m-d');
    
    $dezenas = $this->bicho->getDezenasDaRodada($dataInicio, $dataFim);
    
    if (empty($dezenas)) {
        Response::error('Nenhuma dezena encontrada nesta rodada');
    }
    
    Response::success('Dezenas da rodada', [
        'inicio' => $dataInicio,
        'fim' => $dataFim,
        'total' => count($dezenas),
        'dezenas' => $dezenas
    ]);
    }
}
?>
