<?php
// backend/api/contact.php

require_once 'config.php';
require_once 'cors.php';
require_once 'helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method Not Allowed', 405);
}

$data = sanitizeInput(getPostData());

$name = $data['name'] ?? '';
$email = $data['email'] ?? '';
$phone = $data['phone'] ?? '';
$subject = $data['subject'] ?? '';
$message = $data['message'] ?? '';

// Validate required fields
if (empty($name) || empty($email) || empty($subject) || empty($message)) {
    errorResponse('Missing required fields.', 400);
}

// Validate email
if (!validateEmail($email)) {
    errorResponse('Invalid email address.', 422);
}

// Store submission
$submission = [
    'id' => uniqid(),
    'timestamp' => date('c'),
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'subject' => $subject,
    'message' => $message
];

$filePath = LOGS_DIR . '/contacts.json';
$contacts = [];

if (file_exists($filePath)) {
    $currentData = file_get_contents($filePath);
    $contacts = json_decode($currentData, true) ?: [];
}

$contacts[] = $submission;

if (file_put_contents($filePath, json_encode($contacts, JSON_PRETTY_PRINT)) === false) {
    errorResponse('Failed to save submission.', 500);
}

generateResponse('Contact form submitted successfully.', ['id' => $submission['id']]);
