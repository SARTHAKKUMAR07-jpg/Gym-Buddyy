<?php
// backend/api/verify-payment.php

require_once 'config.php';
require_once 'cors.php';
require_once 'helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method Not Allowed', 405);
}

$data = sanitizeInput(getPostData());

$razorpayOrderId = $data['razorpay_order_id'] ?? '';
$razorpayPaymentId = $data['razorpay_payment_id'] ?? '';
$razorpaySignature = $data['razorpay_signature'] ?? '';

if (empty($razorpayOrderId) || empty($razorpayPaymentId) || empty($razorpaySignature)) {
    errorResponse('Missing payment verification parameters.', 400);
}

// In a real application, you would generate a signature using your Razorpay Secret 
// and compare it with the provided signature to verify authenticity.
// $generatedSignature = hash_hmac('sha256', $razorpayOrderId . "|" . $razorpayPaymentId, 'YOUR_RAZORPAY_SECRET');

// Mock successful validation
$isVerified = true;

if ($isVerified) {
    generateResponse('Payment verified successfully (Mock)', [
        'order_id' => $razorpayOrderId,
        'payment_id' => $razorpayPaymentId,
        'status' => 'verified'
    ]);
} else {
    errorResponse('Payment verification failed.', 400);
}
