<?php
// Command line only: php set_password.php FIN-0231
// Sets the password and signs that person out everywhere.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/lib.php';

$staffId = $argv[1] ?? '';
$user = query('SELECT staff_id, full_name FROM users WHERE staff_id = ?', [$staffId])->fetch();
if (!$user) {
    fwrite(STDERR, "No user with staff ID '$staffId'.\n");
    exit(1);
}
echo "New password for {$user['full_name']} (12 to 72 characters): ";
$password = rtrim((string) fgets(STDIN), "\r\n");
if (strlen($password) < 12 || strlen($password) > 72) {
    fwrite(STDERR, "The password must be 12 to 72 characters.\n");
    exit(1);
}
query('UPDATE users SET password_hash = ? WHERE staff_id = ?', [password_hash($password, PASSWORD_BCRYPT, BCRYPT), $user['staff_id']]);
query('UPDATE user_sessions SET revoked = TRUE WHERE staff_id = ?', [$user['staff_id']]);
echo "Password saved.\n";
