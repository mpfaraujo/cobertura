<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/result_date.php';

$url = 'https://www.ojogodobicho.com/deu_no_poste.htm';
$context = stream_context_create([
    'http' => [
        'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'timeout' => 10
    ]
]);

$html = @file_get_contents($url, false, $context);
if ($html === false) {
    $erro = "ERRO: Não foi possível acessar o site às " . date('d/m/Y H:i:s');
    file_put_contents(__DIR__ . '/logs/scraper_errors.log', $erro . "\n", FILE_APPEND);
    exit(1);
}

$dom = new DOMDocument();
@$dom->loadHTML($html);

try {
    $dataResultado = extractResultDateFromHtml($html, $dom);
} catch (RuntimeException $e) {
    $erro = "ERRO: " . $e->getMessage() . " às " . date('d/m/Y H:i:s');
    file_put_contents(__DIR__ . '/logs/scraper_errors.log', $erro . "\n", FILE_APPEND);
    exit(1);
}

$tabelas = $dom->getElementsByTagName('table');
$tabelaHoje = $tabelas->item(0);
$linhas = $tabelaHoje->getElementsByTagName('tr');

// Cabeçalho
$colunasCabecalho = $linhas->item(0)->getElementsByTagName('th');
if ($colunasCabecalho->length == 0) {
    $colunasCabecalho = $linhas->item(0)->getElementsByTagName('td');
}

$tipos = [];
for ($i = 1; $i < $colunasCabecalho->length; $i++) {
    $tipos[] = trim($colunasCabecalho->item($i)->textContent);
}

$divergencias = [];

// Extrai dados do site
for ($premio = 1; $premio <= 5; $premio++) {
    $linha = $linhas->item($premio);
    $colunas = $linha->getElementsByTagName('td');
    
    for ($i = 1; $i < $colunas->length; $i++) {
        $valor = trim($colunas->item($i)->textContent);
        $tipo = $tipos[$i - 1];
        
        if (preg_match('/(\d{4})-(\d+)/', $valor, $matches)) {
            $milhar = $matches[1];
            $grupo = (int)$matches[2];
            
            // Busca no BD
            $stmt = $conn->prepare("SELECT milhar, grupo FROM resultados_bicho WHERE data = ? AND tipo_sorteio = ? AND premio = ?");
            $stmt->execute([$dataResultado, $tipo, $premio]);
            $resultado = $stmt->fetch();
            
            if (!$resultado) {
                $divergencias[] = "FALTANDO: $dataResultado | $tipo | Prêmio $premio";
            } elseif ($resultado['milhar'] != $milhar || $resultado['grupo'] != $grupo) {
                $divergencias[] = "DIVERGÊNCIA: $dataResultado | $tipo | Prêmio $premio | BD: {$resultado['milhar']}-{$resultado['grupo']} | Site: $milhar-$grupo";
                
                // Atualiza com dados corretos
                $update = $conn->prepare("UPDATE resultados_bicho SET milhar = ?, grupo = ? WHERE data = ? AND tipo_sorteio = ? AND premio = ?");
                $update->execute([$milhar, $grupo, $dataResultado, $tipo, $premio]);
            }
        }
    }
}

// Se houver divergências, grava no log
if (count($divergencias) > 0) {
    $log = date('d/m/Y H:i:s') . " - ALERTAS:\n";
    foreach ($divergencias as $div) {
        $log .= "  - $div\n";
    }
    file_put_contents(__DIR__ . '/logs/scraper_errors.log', $log . "\n", FILE_APPEND);
}

// Se tudo OK, não faz nada (silencioso)
?>
