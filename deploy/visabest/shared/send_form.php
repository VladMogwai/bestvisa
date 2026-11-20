<?php
// visabest.pro forwards leads to the bestvisa.ru handler.
// Beget isolates sites, so the handler cannot be included directly, and a copy
// would rotate the shared amoCRM refresh token and break bestvisa.ru.

$ch = curl_init('https://bestvisa.ru/shared/send_form.php');
curl_setopt_array($ch, [
    CURLOPT_CUSTOMREQUEST => $_SERVER['REQUEST_METHOD'],
    CURLOPT_POSTFIELDS => $_SERVER['REQUEST_METHOD'] === 'POST' ? http_build_query($_POST) : null,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 30,
    CURLOPT_HTTPHEADER => [
        'X-Forwarded-For: ' . ($_SERVER['REMOTE_ADDR'] ?? ''),
        'User-Agent: ' . ($_SERVER['HTTP_USER_AGENT'] ?? ''),
        'Referer: ' . ($_SERVER['HTTP_REFERER'] ?? ''),
    ],
]);
$body = curl_exec($ch);

if ($body === false) {
    http_response_code(502);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Upstream unavailable']);
    exit;
}

http_response_code(curl_getinfo($ch, CURLINFO_RESPONSE_CODE));
header('Content-Type: ' . (curl_getinfo($ch, CURLINFO_CONTENT_TYPE) ?: 'text/html; charset=utf-8'));
echo $body;
