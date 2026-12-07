<?php
// POST with a Bearer token. Cancels that session.
require __DIR__ . '/lib.php';
require_method('POST');
query('UPDATE user_sessions SET revoked = TRUE WHERE session_id = ?', [session_id_from_request()]);
respond(200, ['ok' => true]);
