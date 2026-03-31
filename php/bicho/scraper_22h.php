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
    die("ERRO: Não foi possível acessar o site.\n");
}

$dom = new DOMDocument();
@$dom->loadHTML($html);

try {
    $dataResultado = extractResultDateFromHtml($html, $dom);
} catch (RuntimeException $e) {
    die("ERRO: " . $e->getMessage() . "\n");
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

// Extrai e insere no BD
$stmt = $conn->prepare("INSERT INTO resultados_bicho (data, tipo_sorteio, premio, milhar, grupo) 
VALUES (?, ?, ?, ?, ?)
ON DUPLICATE KEY UPDATE 
    milhar = VALUES(milhar),
    grupo = VALUES(grupo)");

$total = 0;
for ($premio = 1; $premio <= 5; $premio++) {
    $linha = $linhas->item($premio);
    $colunas = $linha->getElementsByTagName('td');
    
    for ($i = 1; $i < $colunas->length; $i++) {
        $valor = trim($colunas->item($i)->textContent);
        $tipo = $tipos[$i - 1];
        
        if (preg_match('/(\d{4})-(\d+)/', $valor, $matches)) {
            $milhar = $matches[1];
            $grupo = (int)$matches[2];
            
            $stmt->execute([$dataResultado, $tipo, $premio, $milhar, $grupo]);
            $total++;
        }
    }
}

$dataResultadoFormatada = date('d/m/Y', strtotime($dataResultado));
echo "Scraper concluído: $total resultados inseridos para $dataResultadoFormatada\n";
?>
