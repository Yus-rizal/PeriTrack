-- Run once, after InternPro.txt. Change the password below and use the same one in config.php.
USE peritrack;

-- Failed logins, used to slow down password guessing.
CREATE TABLE login_attempts (
    attempt_id   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    account      VARCHAR(150) NOT NULL,
    attempted_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_attempts_account (account, attempted_at)
) ENGINE=InnoDB;

-- The API's own database account, limited to what login needs.
CREATE USER 'peritrack_api'@'127.0.0.1' IDENTIFIED BY 'CHANGE_THIS_PASSWORD';
GRANT SELECT, UPDATE (password_hash) ON peritrack.users          TO 'peritrack_api'@'127.0.0.1';
GRANT SELECT, INSERT, UPDATE         ON peritrack.user_sessions  TO 'peritrack_api'@'127.0.0.1';
GRANT SELECT, INSERT, DELETE         ON peritrack.login_attempts TO 'peritrack_api'@'127.0.0.1';
