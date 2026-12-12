<?php
declare(strict_types=1);

const MAX_PAYLOAD_BYTES = 8 * 1024 * 1024;
const MAX_FILES = 100;

function respond(int $status, array $data = []): never
{
    http_response_code($status);
    echo json_encode($data, JSON_THROW_ON_ERROR);
    exit;
}

header('Content-Type: application/json');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405);
}

$signature = $_SERVER['HTTP_X_HUB_SIGNATURE_256'] ?? '';
if (!preg_match('/\Asha256=[a-f0-9]{64}\z/', $signature)) {
    respond(403);
}
$secretFile = __DIR__ . '/private/deploy-secret';
$secret = is_readable($secretFile) ? trim(file_get_contents($secretFile) ?: '') : '';
if ($secret === '') {
    respond(503);
}

$body = file_get_contents('php://input', false, null, 0, MAX_PAYLOAD_BYTES + 1);
if ($body === false || strlen($body) > MAX_PAYLOAD_BYTES) {
    respond(413);
}
if (!hash_equals('sha256=' . hash_hmac('sha256', $body, $secret), $signature)) {
    respond(403);
}

$payload = json_decode($body, true);
$commit = $payload['commit'] ?? '';
$run = $payload['run'] ?? 0;
$files = $payload['files'] ?? null;
if (!is_string($commit) || !preg_match('/\A[a-f0-9]{40}\z/', $commit) ||
    !is_int($run) || $run < 1 ||
    !is_array($files) || !isset($files['index.html']) || count($files) > MAX_FILES) {
    respond(400);
}

$contents = [];
foreach ($files as $path => $encoded) {
    $allowed = 'index.html' === $path || (is_string($path) && preg_match(
        '~\A(?:assets/)?[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}\.(?:css|js|png|jpe?g|webp|avif|gif|svg|ico|woff2?)\z~',
        $path
    ));
    $data = is_string($encoded) ? base64_decode($encoded, true) : false;
    if (!$allowed || $data === false) {
        respond(400);
    }
    $contents[$path] = $data;
}

$lock = fopen(__DIR__ . '/private/deploy.lock', 'c');
if ($lock === false || !flock($lock, LOCK_EX)) {
    respond(503);
}
$current = __DIR__ . '/public';
$metadataFile = $current . '/release.json';
$previous = is_file($metadataFile) ? json_decode(file_get_contents($metadataFile), true) : [];
if (($previous['run'] ?? 0) > $run) {
    respond(409, ['error' => 'A newer build is already active.']);
}
if (($previous['commit'] ?? '') === $commit && ($previous['run'] ?? 0) === $run) {
    respond(200, $previous);
}
if (file_exists($current) && !is_link($current)) {
    respond(503, ['error' => 'Existing public directory cannot be replaced.']);
}

// Each deployment writes a new directory. Readers switch to it in one rename.
umask(0022);
$release = 'releases/' . $commit . '-' . bin2hex(random_bytes(6));
$directory = __DIR__ . '/' . $release;
$pointer = __DIR__ . '/.public-' . basename($release);
$metadata = ['commit' => $commit, 'run' => $run];
try {
    if (!mkdir($directory, 0755) || !mkdir($directory . '/assets', 0755)) {
        throw new RuntimeException('Cannot create a release.');
    }
    $contents['release.json'] = json_encode($metadata, JSON_THROW_ON_ERROR) . "\n";
    foreach ($contents as $path => $data) {
        if (file_put_contents($directory . '/' . $path, $data) !== strlen($data)) {
            throw new RuntimeException('Cannot write a release file.');
        }
    }
    if (!symlink($release, $pointer) || !rename($pointer, $current)) {
        throw new RuntimeException('Cannot activate the release.');
    }
} catch (Throwable $error) {
    error_log('Pizza release ' . $commit . ': ' . $error->getMessage());
    respond(503, ['error' => 'The release could not be activated.']);
}

respond(200, $metadata);
