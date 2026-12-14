<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow, noarchive');

const MAX_PARTICIPANTS = 3;
const ACTIVE_WINDOW = 120;
const MAX_MESSAGES = 500;
const MESSAGE_RETENTION = 2592000;

function respond(array $payload, int $status = 200)
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return $_POST;
    }

    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $_POST;
}

function clean_text(string $value, int $maxLength): string
{
    $value = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '');
    return function_exists('mb_substr')
        ? mb_substr($value, 0, $maxLength, 'UTF-8')
        : substr($value, 0, $maxLength);
}

function text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

function text_lower(string $value): string
{
    return function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value);
}

function valid_client_id(string $value): bool
{
    return (bool) preg_match('/^[a-f0-9-]{20,50}$/i', $value);
}

function empty_state(): array
{
    return ['participants' => [], 'messages' => [], 'rate_limits' => []];
}

function normalize(array $state): array
{
    $now = time();
    $state += empty_state();
    $state['participants'] = array_values(array_filter(
        is_array($state['participants']) ? $state['participants'] : [],
        fn($person) => is_array($person) && isset($person['last_seen']) && ($now - (int) $person['last_seen']) <= ACTIVE_WINDOW
    ));
    $state['messages'] = array_values(array_slice(array_filter(
        is_array($state['messages']) ? $state['messages'] : [],
        fn($message) => is_array($message) && isset($message['timestamp']) && ($now - (int) $message['timestamp']) <= MESSAGE_RETENTION
    ), -MAX_MESSAGES));
    $state['rate_limits'] = array_filter(
        is_array($state['rate_limits']) ? $state['rate_limits'] : [],
        fn($timestamp) => ($now - (int) $timestamp) <= 10
    );
    return $state;
}

function public_state(array $state, ?string $after = null): array
{
    $messages = $state['messages'];
    if ($after !== null && $after !== '') {
        $seen = false;
        $filtered = [];
        foreach ($messages as $message) {
            if ($seen) $filtered[] = $message;
            if (($message['id'] ?? '') === $after) $seen = true;
        }
        if ($seen) $messages = $filtered;
    }

    return [
        'participants' => array_map(fn($person) => [
            'id' => $person['id'],
            'name' => $person['name']
        ], $state['participants']),
        'messages' => array_map(fn($message) => [
            'id' => $message['id'],
            'client_id' => $message['client_id'],
            'name' => $message['name'],
            'text' => $message['text'],
            'type' => $message['type'] ?? 'text',
            'sticker_id' => $message['sticker_id'] ?? null,
            'created_at' => $message['created_at']
        ], $messages)
    ];
}

$storageDir = __DIR__ . DIRECTORY_SEPARATOR . 'storage';
if (!is_dir($storageDir) && !mkdir($storageDir, 0775, true) && !is_dir($storageDir)) {
    respond(['ok' => false, 'error' => 'O armazenamento do chat não está disponível.'], 500);
}

$file = $storageDir . DIRECTORY_SEPARATOR . 'chat.json';
$handle = fopen($file, 'c+');
if ($handle === false || !flock($handle, LOCK_EX)) {
    respond(['ok' => false, 'error' => 'Não foi possível acessar o chat agora.'], 500);
}

try {
    rewind($handle);
    $raw = stream_get_contents($handle);
    $decoded = $raw ? json_decode($raw, true) : null;
    $state = normalize(is_array($decoded) ? $decoded : empty_state());
    $action = (string) ($_GET['action'] ?? 'state');
    $data = input();
    $changed = false;
    $response = [];
    $status = 200;

    if ($action === 'join') {
        $clientId = clean_text((string) ($data['client_id'] ?? ''), 50);
        $name = clean_text((string) ($data['name'] ?? ''), 30);
        if (!valid_client_id($clientId)) {
            throw new InvalidArgumentException('Identificação do navegador inválida.');
        }
        if (text_length($name) < 2) {
            throw new InvalidArgumentException('Digite um nome com pelo menos 2 caracteres.');
        }

        $existingIndex = null;
        foreach ($state['participants'] as $index => $person) {
            if ($person['id'] === $clientId) $existingIndex = $index;
            if ($person['id'] !== $clientId && text_lower($person['name']) === text_lower($name)) {
                throw new RuntimeException('Esse nome já está sendo usado na conversa.');
            }
        }

        if ($existingIndex === null && count($state['participants']) >= MAX_PARTICIPANTS) {
            throw new RuntimeException('A conversa já está com os três lugares ocupados.');
        }

        $person = ['id' => $clientId, 'name' => $name, 'last_seen' => time()];
        if ($existingIndex === null) $state['participants'][] = $person;
        else $state['participants'][$existingIndex] = $person;
        $changed = true;
        $response = ['ok' => true, 'me' => ['id' => $clientId, 'name' => $name]] + public_state($state);
    } elseif ($action === 'state') {
        $clientId = clean_text((string) ($_GET['client_id'] ?? ''), 50);
        $after = clean_text((string) ($_GET['after'] ?? ''), 50);
        $found = false;
        foreach ($state['participants'] as &$person) {
            if ($person['id'] === $clientId) {
                $person['last_seen'] = time();
                $found = true;
                $changed = true;
                break;
            }
        }
        unset($person);
        if (!$found) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        $response = ['ok' => true] + public_state($state, $after);
    } elseif ($action === 'message') {
        $clientId = clean_text((string) ($data['client_id'] ?? ''), 50);
        $type = clean_text((string) ($data['type'] ?? 'text'), 12);
        $text = clean_text((string) ($data['text'] ?? ''), 800);
        $stickerId = clean_text((string) ($data['sticker_id'] ?? ''), 20);
        $allowedStickers = ['amei', 'risada', 'valeu', 'uau', 'oi', 'boa', 'partiu', 'perfeito'];
        if ($type === 'sticker') {
            if (!in_array($stickerId, $allowedStickers, true)) {
                throw new InvalidArgumentException('Figurinha inválida.');
            }
            $text = '';
        } else {
            $type = 'text';
            $stickerId = '';
            if ($text === '') throw new InvalidArgumentException('A mensagem está vazia.');
        }

        $sender = null;
        foreach ($state['participants'] as &$person) {
            if ($person['id'] === $clientId) {
                $person['last_seen'] = time();
                $sender = $person;
                break;
            }
        }
        unset($person);
        if ($sender === null) throw new RuntimeException('Sua sessão expirou. Entre novamente.');
        if (isset($state['rate_limits'][$clientId]) && (microtime(true) - (float) $state['rate_limits'][$clientId]) < .7) {
            throw new RuntimeException('Aguarde um instante antes de enviar outra mensagem.');
        }

        $timestamp = time();
        $message = [
            'id' => bin2hex(random_bytes(8)),
            'client_id' => $clientId,
            'name' => $sender['name'],
            'text' => $text,
            'type' => $type,
            'sticker_id' => $stickerId !== '' ? $stickerId : null,
            'created_at' => gmdate('c', $timestamp),
            'timestamp' => $timestamp
        ];
        $state['messages'][] = $message;
        $state['messages'] = array_slice($state['messages'], -MAX_MESSAGES);
        $state['rate_limits'][$clientId] = microtime(true);
        $changed = true;
        $response = ['ok' => true, 'message' => $message];
    } elseif ($action === 'leave') {
        $clientId = clean_text((string) ($data['client_id'] ?? ''), 50);
        $state['participants'] = array_values(array_filter(
            $state['participants'],
            fn($person) => $person['id'] !== $clientId
        ));
        unset($state['rate_limits'][$clientId]);
        $changed = true;
        $response = ['ok' => true];
    } else {
        $status = 404;
        $response = ['ok' => false, 'error' => 'Ação não encontrada.'];
    }

    if ($changed) {
        rewind($handle);
        ftruncate($handle, 0);
        fwrite($handle, json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        fflush($handle);
    }

    flock($handle, LOCK_UN);
    fclose($handle);
    respond($response, $status);
} catch (InvalidArgumentException $error) {
    flock($handle, LOCK_UN);
    fclose($handle);
    respond(['ok' => false, 'error' => $error->getMessage()], 422);
} catch (RuntimeException $error) {
    flock($handle, LOCK_UN);
    fclose($handle);
    respond(['ok' => false, 'error' => $error->getMessage()], 409);
} catch (Throwable $error) {
    flock($handle, LOCK_UN);
    fclose($handle);
    respond(['ok' => false, 'error' => 'Erro interno no chat.'], 500);
}
