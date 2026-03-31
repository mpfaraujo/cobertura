<?php
// Headers CORS - ANTES DE TUDO
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Max-Age: 3600');
header('Content-Type: application/json');

// Responde OPTIONS imediatamente
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}



// Autoload de dependências
require_once 'controllers/AuthController.php';
require_once 'controllers/CoverageController.php';
require_once 'middleware/auth.php';
require_once 'utils/response.php';

// Pega a URI e método HTTP
$request_uri = $_SERVER['REQUEST_URI'];
$request_method = $_SERVER['REQUEST_METHOD'];

// Remove a base da URI (/cobertura/api/)
$base_path = '/cobertura/api';
$path = str_replace($base_path, '', parse_url($request_uri, PHP_URL_PATH));
$path = trim($path, '/');

// Divide o path em segmentos
$segments = explode('/', $path);

// Roteamento
try {
    // Rotas de autenticação (públicas)
    if ($segments[0] === 'auth') {
        $authController = new AuthController();
        
        if ($segments[1] === 'register' && $request_method === 'POST') {
            $authController->register();
        } elseif ($segments[1] === 'login' && $request_method === 'POST') {
            $authController->login();
        } else {
            Response::error('Rota não encontrada', 404);
        }
    }
    
    // Rotas de coberturas (protegidas)
    elseif ($segments[0] === 'coverages') {
        $user_id = AuthMiddleware::authenticate();
        $coverageController = new CoverageController();
        
        if ($request_method === 'POST' && count($segments) === 1) {
            // POST /coverages - criar
            $coverageController->create($user_id);
        } elseif ($request_method === 'GET' && count($segments) === 1) {
            // GET /coverages - listar todas
            $coverageController->getAll($user_id);
        } elseif ($request_method === 'GET' && count($segments) === 2) {
            // GET /coverages/{id} - buscar uma
            $coverageController->getOne($segments[1], $user_id);
        } elseif ($request_method === 'PUT' && count($segments) === 2) {
            // PUT /coverages/{id} - atualizar
            $coverageController->update($segments[1], $user_id);
        } else {
            Response::error('Rota não encontrada', 404);
        }
    }
// Rotas de coberturas (protegidas)
    elseif ($segments[0] === 'coverages') {
        $user_id = AuthMiddleware::authenticate();
        $coverageController = new CoverageController();
        
        if ($request_method === 'POST' && count($segments) === 1) {
            // POST /coverages - criar
            $coverageController->create($user_id);
        } elseif ($request_method === 'GET' && count($segments) === 1) {
            // GET /coverages - listar todas
            $coverageController->getAll($user_id);
        } elseif ($request_method === 'GET' && count($segments) === 2) {
            // GET /coverages/{id} - buscar uma
            $coverageController->getOne($segments[1], $user_id);
        } elseif ($request_method === 'PUT' && count($segments) === 2) {
            // PUT /coverages/{id} - atualizar
            $coverageController->update($segments[1], $user_id);
        } else {
            Response::error('Rota não encontrada', 404);
        }
    }
    
    // Rotas da rodada:
        elseif ($segments[0] === 'bicho' && $segments[1] === 'rodada' && $segments[2] === 'dezenas' && $request_method === 'GET') {
    require_once 'controllers/BichoController.php';
    $controller = new BichoController();
    $controller->getDezenasDaRodada();
}
    
    
  // Rotas do Jogo do Bicho (públicas)
    elseif ($segments[0] === 'bicho') {
        require_once 'controllers/BichoController.php';
        $bichoController = new BichoController();
        
        if ($request_method === 'GET' && count($segments) === 2 && $segments[1] === 'hoje') {
            // GET /bicho/hoje
            $bichoController->getHoje();
        } elseif ($request_method === 'GET' && count($segments) === 3 && $segments[2] === 'dezenas') {
            // GET /bicho/{data}/dezenas
            $bichoController->getDezenasByData($segments[1]);
        } elseif ($request_method === 'GET' && count($segments) === 2) {
            // GET /bicho/{data} (formato: YYYY-MM-DD)
            $bichoController->getByData($segments[1]);
        } else {
            Response::error('Rota não encontrada', 404);
        }
    }
    
    elseif ($segments[0] === 'bicho' && $segments[1] === 'rodada' && $segments[2] === 'dezenas' && $request_method === 'GET') {
    require_once 'controllers/BichoController.php';
    $controller = new BichoController();
    $controller->getDezenasDaRodada();
}

    // Rota raiz (documentação básica)
    elseif ($path === '' || $path === '/') {
        Response::success('API de Coberturas Lotofácil e Jogo do Bicho', [
            'version' => '1.0',
            'endpoints' => [
                'POST /auth/register' => 'Registrar usuário',
                'POST /auth/login' => 'Login',
                'POST /coverages' => 'Criar cobertura (autenticado)',
                'GET /coverages' => 'Listar coberturas (autenticado)',
                'GET /coverages/{id}' => 'Buscar cobertura (autenticado)',
                'PUT /coverages/{id}' => 'Atualizar cobertura (autenticado)',
                'GET /bicho/hoje' => 'Resultados de hoje (público)',
                'GET /bicho/{data}' => 'Resultados por data YYYY-MM-DD (público)'
            ]
        ]);
    }
    
    else {
        Response::error('Rota não encontrada', 404);
    }
    
} catch (Exception $e) {
    Response::error('Erro interno: ' . $e->getMessage(), 500);
}
?>
