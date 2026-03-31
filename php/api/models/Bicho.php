<?php
class Bicho {
    private $conn;
    private $table = 'resultados_bicho';

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getByData($data) {
        $query = "SELECT * FROM " . $this->table . " 
                  WHERE data = :data 
                  ORDER BY 
                    FIELD(tipo_sorteio, 'PPT', 'PTM', 'PT', 'PTV', 'PTN', 'FED', 'COR'),
                    premio ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':data', $data);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getHoje() {
        $hoje = date('Y-m-d');
        return $this->getByData($hoje);
    }

    public function getDezenasByData($data) {
    // Filtra apenas PTM, PT, PTV, PTN, FED
    $query = "SELECT tipo_sorteio, milhar FROM " . $this->table . " 
              WHERE data = :data 
              AND tipo_sorteio IN ('PTM', 'PT', 'PTV', 'PTN', 'FED')
              AND milhar != '0000'
              ORDER BY 
                FIELD(tipo_sorteio, 'PTM', 'PT', 'PTV', 'PTN', 'FED'),
                premio ASC";
    
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':data', $data);
    $stmt->execute();

    $resultados = $stmt->fetchAll();
    
    // Extrai dezenas (últimos 2 dígitos)
    $dezenas = [];
    foreach ($resultados as $resultado) {
        $milhar = $resultado['milhar'];
        $dezena = substr($milhar, -2); // Últimos 2 dígitos
        $dezenas[] = $dezena;
    }
    
    return array_values(array_unique($dezenas)); // Remove duplicatas
    }
    public function getDezenasSemana($dataSegunda) {
        // Valida se é segunda-feira
        $diaSemana = date('N', strtotime($dataSegunda)); // 1 = segunda
        if ($diaSemana != 1) {
            throw new Exception('Data informada não é uma segunda-feira');
        }
        
        // Pega dezenas de segunda (dia 1) até domingo (dia 7)
        $dataDomingo = date('Y-m-d', strtotime($dataSegunda . ' +6 days'));
        
        $query = "SELECT DISTINCT milhar FROM " . $this->table . " 
                  WHERE data BETWEEN :dataInicio AND :dataFim
                  AND tipo_sorteio IN ('PTM', 'PT', 'PTV', 'PTN', 'FED')
                  AND milhar != '0000'
                  ORDER BY data ASC, premio ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':dataInicio', $dataSegunda);
        $stmt->bindParam(':dataFim', $dataDomingo);
        $stmt->execute();
    
        $resultados = $stmt->fetchAll();
        
        // Extrai dezenas
        $dezenas = [];
        foreach ($resultados as $resultado) {
            $milhar = $resultado['milhar'];
            $dezena = substr($milhar, -2);
            $dezenas[] = $dezena;
        }
        
        return array_values(array_unique($dezenas));
    }
    public function getDezenasDaRodada($dataInicio, $dataFim) {
    $query = "SELECT tipo_sorteio, milhar FROM " . $this->table . " 
              WHERE data BETWEEN :dataInicio AND :dataFim
              AND tipo_sorteio IN ('PTM', 'PT', 'PTV', 'PTN', 'FED')
              AND milhar != '0000'
              ORDER BY data, FIELD(tipo_sorteio, 'PTM', 'PT', 'PTV', 'PTN', 'FED'), premio ASC";
    
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':dataInicio', $dataInicio);
    $stmt->bindParam(':dataFim', $dataFim);
    $stmt->execute();

    $resultados = $stmt->fetchAll();
    
    $dezenas = [];
    foreach ($resultados as $resultado) {
        $milhar = $resultado['milhar'];
        $dezena = substr($milhar, -2);
        $dezenas[] = $dezena;
    }
    
    return $dezenas; // COM duplicatas (não remove)
}
}
