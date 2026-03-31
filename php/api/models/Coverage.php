<?php
class Coverage {
    private $conn;
    private $table = 'coverages';

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create($user_id, $grupo_a, $fixos_a, $fixos_b, $jogos) {
        $query = "INSERT INTO " . $this->table . " 
                  (user_id, grupo_a, fixos_a, fixos_b, jogos) 
                  VALUES (:user_id, :grupo_a, :fixos_a, :fixos_b, :jogos)";
        
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':grupo_a', $grupo_a);
        $stmt->bindParam(':fixos_a', $fixos_a);
        $stmt->bindParam(':fixos_b', $fixos_b);
        $stmt->bindParam(':jogos', $jogos);

        if ($stmt->execute()) {
            return $this->conn->lastInsertId();
        }

        return false;
    }

    public function getByUserId($user_id, $period = 'all') {
        $where = "user_id = :user_id";
        
        // Filtro por período
        if ($period !== 'all') {
            $months = (int)str_replace('m', '', $period);
            $where .= " AND created_at >= DATE_SUB(NOW(), INTERVAL $months MONTH)";
        }

        $query = "SELECT * FROM " . $this->table . " 
                  WHERE $where 
                  ORDER BY created_at DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function getById($id, $user_id) {
        $query = "SELECT * FROM " . $this->table . " 
                  WHERE id = :id AND user_id = :user_id 
                  LIMIT 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();

        return $stmt->fetch();
    }

    public function update($id, $user_id, $grupo_a, $fixos_a, $fixos_b, $jogos) {
        $query = "UPDATE " . $this->table . " 
                  SET grupo_a = :grupo_a, 
                      fixos_a = :fixos_a, 
                      fixos_b = :fixos_b, 
                      jogos = :jogos 
                  WHERE id = :id AND user_id = :user_id";
        
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->bindParam(':grupo_a', $grupo_a);
        $stmt->bindParam(':fixos_a', $fixos_a);
        $stmt->bindParam(':fixos_b', $fixos_b);
        $stmt->bindParam(':jogos', $jogos);

        return $stmt->execute();
    }
}
?>