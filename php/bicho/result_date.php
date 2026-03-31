<?php

function extractResultDateFromHtml(string $html, DOMDocument $dom): string {
    $decodedHtml = html_entity_decode($html, ENT_QUOTES | ENT_HTML5, 'UTF-8');

    $patterns = [
        '/\b([A-Za-zÀ-ÿ-]+,\s*\d{1,2}\s+de\s+[A-Za-zÀ-ÿçÇ]+\s+de\s+\d{4})\b/u',
        '/\b(\d{1,2}\/\d{1,2}\/\d{4})\b/u',
    ];

    foreach ($patterns as $pattern) {
        if (preg_match($pattern, $decodedHtml, $matches)) {
            $parsed = parsePortugueseDate($matches[1]);
            if ($parsed !== null) {
                return $parsed;
            }
        }
    }

    $xpath = new DOMXPath($dom);
    foreach ($xpath->query('//h1|//h2|//h3|//strong|//b') as $node) {
        $parsed = parsePortugueseDate(trim($node->textContent));
        if ($parsed !== null) {
            return $parsed;
        }
    }

    throw new RuntimeException('Não foi possível extrair a data do resultado a partir da página.');
}

function parsePortugueseDate(string $rawDate): ?string {
    $normalized = mb_strtolower(trim($rawDate), 'UTF-8');
    $normalized = preg_replace('/^[a-zà-ÿ-]+,\s*/u', '', $normalized);
    $normalized = preg_replace('/\s+/', ' ', $normalized);

    if (preg_match('/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/', $normalized, $matches)) {
        return sprintf('%04d-%02d-%02d', (int)$matches[3], (int)$matches[2], (int)$matches[1]);
    }

    if (!preg_match('/^(\d{1,2}) de ([a-zà-ÿç]+) de (\d{4})$/u', $normalized, $matches)) {
        return null;
    }

    $months = [
        'janeiro' => 1,
        'fevereiro' => 2,
        'marco' => 3,
        'março' => 3,
        'abril' => 4,
        'maio' => 5,
        'junho' => 6,
        'julho' => 7,
        'agosto' => 8,
        'setembro' => 9,
        'outubro' => 10,
        'novembro' => 11,
        'dezembro' => 12,
    ];

    $monthName = $matches[2];
    if (!isset($months[$monthName])) {
        return null;
    }

    return sprintf('%04d-%02d-%02d', (int)$matches[3], $months[$monthName], (int)$matches[1]);
}
