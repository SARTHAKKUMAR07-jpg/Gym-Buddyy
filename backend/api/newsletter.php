<?php
// backend/api/newsletter.php

require_once 'config.php';
require_once 'cors.php';
require_once 'helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method Not Allowed', 405);
}

$data = sanitizeInput(getPostData());
$email = $data['email'] ?? '';

if (empty($email)) {
    errorResponse('Email is required.', 400);
}

if (!validateEmail($email)) {
    errorResponse('Invalid email address.', 422);
}

$filePath = LOGS_DIR . '/newsletter.json';
$subscribers = [];

if (file_exists($filePath)) {
    $currentData = file_get_contents($filePath);
    $subscribers = json_decode($currentData, true) ?: [];
}

// Prevent duplicate subscriptions
foreach ($subscribers as $subscriber) {
    if ($subscriber['email'] === $email) {
        // We can either return an error or just a success message (idempotent)
        errorResponse('Email is already subscribed.', 422);
    }
}

$subscribers[] = [
    'email' => $email,
    'subscribed_at' => date('c')
];

if (file_put_contents($filePath, json_encode($subscribers, JSON_PRETTY_PRINT)) === false) {
    errorResponse('Failed to subscribe.', 500);
}

generateResponse('Successfully subscribed to the newsletter.');
