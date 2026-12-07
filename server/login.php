<?php
// POST {"staffId": "FIN-0231" or work email, "password": "..."} -> {"token", "user"}
require __DIR__ . '/lib.php';
require_method('POST');

const MAX_FAILURES = 5; // per account, in 15 minutes
// Checked when the account doesn't exist, so both cases take the same time.
const DUMMY_HASH = '$2y$10$EXONbBg6FF0rwUbzdHx7Fej4v5HIwFtyehwnLXoLgjKsGH3t6squW';

$body = json_decode(file_get_contents('php://input'), true);
$login = is_array($body) ? ($body['staffId'] ?? null) : null;
$password = is_array($body) ? ($body['password'] ?? null) : null;
if (!is_string($login) || !is_string($password) || trim($login) === '' || $password === '' || strlen($login) > 150) {
    respond(400, ['error' => 'Enter your Staff ID and password.']);
}
$login = trim($login);

$user = query('SELECT * FROM users WHERE staff_id = ? OR email = ? LIMIT 1', [$login, $login])->fetch();
$account = $user ? $user['staff_id'] : $login;

$failures = query(
    'SELECT COUNT(*) FROM login_attempts WHERE account = ? AND attempted_at > NOW() - INTERVAL 15 MINUTE',
    [$account]
)->fetchColumn();
if ($failures >= MAX_FAILURES) {
    respond(429, ['error' => 'Too many failed attempts. Try again in 15 minutes.']);
}

$hash = $user && $user['password_hash'] ? $user['password_hash'] : DUMMY_HASH;
$correct = password_verify($password, $hash);
if (!$correct || $hash === DUMMY_HASH || $user['status'] === 'offboarded') {
    query('DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL 1 DAY');
    query('INSERT INTO login_attempts (account) VALUES (?)', [$account]);
    respond(401, ['error' => 'Check your Staff ID and password and try again.']);
}

query('DELETE FROM login_attempts WHERE account = ?', [$account]);
$token = bin2hex(random_bytes(32));
query(
    'INSERT INTO user_sessions (session_id, staff_id, expires_at) VALUES (?, ?, NOW() + INTERVAL 7 DAY)',
    [hash('sha256', $token), $user['staff_id']]
);
respond(200, ['token' => $token, 'user' => public_user($user)]);
