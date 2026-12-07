<?php
// Shared helpers for every endpoint. Works on PHP 7.0 and newer.

ini_set('display_errors', '0');

const BCRYPT = ['cost' => 10];

set_exception_handler(function ($e) {
    error_log('PeriTrack API: ' . $e->getMessage());
    if (PHP_SAPI === 'cli') {
        fwrite(STDERR, $e->getMessage() . "\n");
        exit(1);
    }
    respond(500, ['error' => 'Something went wrong on the server.']);
});

function respond(int $status, array $body)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function require_method(string $method)
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        header("Allow: $method");
        respond(405, ['error' => 'Method not allowed.']);
    }
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = require __DIR__ . '/config.php';
        $pdo = new PDO($c['dsn'], $c['user'], $c['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

function query(string $sql, array $params = []): PDOStatement
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt;
}

/** The user fields the app may see. */
function public_user(array $u): array
{
    return ['id' => $u['staff_id'], 'name' => $u['full_name'], 'email' => $u['email'], 'role' => $u['role']];
}

/** SHA-256 of the "Authorization: Bearer ..." token, which is what user_sessions stores. */
function session_id_from_request(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('getallheaders')) {
        // Apache can hide this header from PHP.
        $header = array_change_key_case(getallheaders())['authorization'] ?? '';
    }
    return preg_match('/^Bearer ([0-9a-f]{64})$/i', $header, $m) ? hash('sha256', strtolower($m[1])) : '';
}

/** Call this first in every endpoint that needs a signed-in user. Pass 'admin' for admin-only endpoints. */
function require_user(string $role = ''): array
{
    $user = query(
        "SELECT u.* FROM user_sessions s JOIN users u ON u.staff_id = s.staff_id
         WHERE s.session_id = ? AND s.revoked = FALSE AND s.expires_at > NOW() AND u.status <> 'offboarded'",
        [session_id_from_request()]
    )->fetch();
    if (!$user) {
        respond(401, ['error' => 'Please sign in again.']);
    }
    if ($role !== '' && $user['role'] !== $role) {
        respond(403, ['error' => "You don't have access to this."]);
    }
    return $user;
}
