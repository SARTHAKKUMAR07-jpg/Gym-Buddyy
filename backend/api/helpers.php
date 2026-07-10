<?php
// backend/api/helpers.php

/**
 * Output a JSON response and exit
 */
function jsonResponse($success, $message, $data = [], $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);
    exit();
}

/**
 * Output an error response and exit
 */
function errorResponse($message, $statusCode = 400) {
    jsonResponse(false, $message, [], $statusCode);
}

/**
 * Output a success response and exit
 */
function generateResponse($message, $data = []) {
    jsonResponse(true, $message, $data, 200);
}

/**
 * Sanitize input data to prevent XSS
 */
function sanitizeInput($data) {
    if (is_array($data)) {
        foreach ($data as $key => $value) {
            $data[$key] = sanitizeInput($value);
        }
        return $data;
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}

/**
 * Validate an email address
 */
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

/**
 * Get POST data properly (supports JSON payload or form data)
 */
function getPostData() {
    $contentType = isset($_SERVER["CONTENT_TYPE"]) ? trim($_SERVER["CONTENT_TYPE"]) : '';
    if (strpos($contentType, 'application/json') !== false) {
        $content = trim(file_get_contents("php://input"));
        return json_decode($content, true) ?: [];
    }
    return $_POST;
}

/**
 * Global exception handler to catch unexpected errors and format as JSON
 */
set_exception_handler(function ($e) {
    errorResponse("An unexpected server error occurred.", 500);
});
