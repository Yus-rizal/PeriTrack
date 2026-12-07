<?php
// GET with a Bearer token -> {"user"}
require __DIR__ . '/lib.php';
require_method('GET');
respond(200, ['user' => public_user(require_user())]);
