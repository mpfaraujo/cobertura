<?php
class Database {
    private $host = "localhost";
    private $db_name = "u824839049_cobertura";
    private $username = "u824839049_adminCob";
    private $password = "adminCob123";
    private $conn;
    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4",
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            
            // Define timezone do MySQL para horário de Brasília
            $this->conn->exec("SET time_zone = '-03:00'");
            
        } catch(PDOException $e) {
            echo json_encode(['error' => 'Erro na conexão: ' . $e->getMessage()]);
            exit();
        }
        return $this->conn;
    }
}
?>