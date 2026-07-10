<?php
// backend/api/create-order.php

require_once 'config.php';
require_once 'cors.php';
require_once 'helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method Not Allowed', 405);
}

$data = sanitizeInput(getPostData());

$amount = $data['amount'] ?? 0;
$currency = $data['currency'] ?? 'INR';
$receiptId = $data['receipt'] ?? 'receipt_' . time();

if (empty($amount) || !is_numeric($amount) || $amount <= 0) {
    errorResponse('Valid amount is required.', 400);
}

// Mocking Razorpay Order creation response
$mockOrderId = 'order_' . uniqid();

$response = [
    'id' => $mockOrderId,
    'entity' => 'order',
    'amount' => (int)$amount,
    'amount_paid' => 0,
    'amount_due' => (int)$amount,
    'currency' => $currency,
    'receipt' => $receiptId,
    'status' => 'created',
    'attempts' => 0,
    'notes' => [],
    'created_at' => time()
];

generateResponse('Order created successfully (Mock)', $response);
