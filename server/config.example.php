<?php
// Copy this file to config.php and fill in your own values. config.php is not committed to git.
return [
    // Synology's MariaDB 10 package normally uses port 3307. MySQL and XAMPP use 3306.
    'dsn'      => 'mysql:host=127.0.0.1;port=3307;dbname=peritrack;charset=utf8mb4',
    'user'     => 'peritrack_api',
    'password' => 'CHANGE_THIS_PASSWORD',
];
