<?php
// backend/api/config.php

// Disable HTML error output to prevent exposing PHP warnings in JSON responses
ini_set('display_errors', 0);
ini_set('log_errors', 1);
// Optional: specify a log file for PHP errors
// ini_set('error_log', __DIR__ . '/../logs/php_errors.log');

// Set default timezone
date_default_timezone_set('UTC');

// Define constants for paths
define('BACKEND_ROOT', __DIR__ . '/..');
define('LOGS_DIR', BACKEND_ROOT . '/logs');
define('UPLOADS_DIR', BACKEND_ROOT . '/uploads');

// Ensure directories exist
if (!is_dir(LOGS_DIR)) {
    mkdir(LOGS_DIR, 0755, true);
}
if (!is_dir(UPLOADS_DIR)) {
    mkdir(UPLOADS_DIR, 0755, true);
}
