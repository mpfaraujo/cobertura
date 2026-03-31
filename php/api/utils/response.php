<?php
class Response {
    public static function json($data, $status_code = 200) {
        http_response_code($status_code);
        header('Content-Type: application/json');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit();
    }

    public static function success($message, $data = null, $status_code = 200) {
        self::json([
            'status' => 'success',
            'message' => $message,
            'data' => $data
        ], $status_code);
    }

    public static function error($message, $status_code = 400) {
        self::json([
            'status' => 'error',
            'message' => $message
        ], $status_code);
    }
}
?>