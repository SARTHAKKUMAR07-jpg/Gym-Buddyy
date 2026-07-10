<?php
// backend/api/feedback.php

require_once 'config.php';
require_once 'cors.php';
require_once 'helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method Not Allowed', 405);
}

$data = sanitizeInput(getPostData());

$studentName = $data['studentName'] ?? '';
$course = $data['course'] ?? '';
$rating = $data['rating'] ?? '';
$review = $data['review'] ?? '';

if (empty($studentName) || empty($course) || empty($rating) || empty($review)) {
    errorResponse('Missing required fields.', 400);
}

if (!is_numeric($rating) || $rating < 1 || $rating > 5) {
    errorResponse('Rating must be a number between 1 and 5.', 422);
}

$feedback = [
    'id' => uniqid(),
    'timestamp' => date('c'),
    'studentName' => $studentName,
    'course' => $course,
    'rating' => (int)$rating,
    'review' => $review
];

$filePath = LOGS_DIR . '/feedback.json';
$feedbacks = [];

if (file_exists($filePath)) {
    $currentData = file_get_contents($filePath);
    $feedbacks = json_decode($currentData, true) ?: [];
}

$feedbacks[] = $feedback;

if (file_put_contents($filePath, json_encode($feedbacks, JSON_PRETTY_PRINT)) === false) {
    errorResponse('Failed to save feedback.', 500);
}

generateResponse('Feedback submitted successfully.', ['id' => $feedback['id']]);
