<?php
// backend/api/upload.php

require_once 'config.php';
require_once 'cors.php';
require_once 'helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse('Method Not Allowed', 405);
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    errorResponse('No file uploaded or an upload error occurred.', 400);
}

$file = $_FILES['file'];
$maxSize = 5 * 1024 * 1024; // 5 MB

if ($file['size'] > $maxSize) {
    errorResponse('File is too large. Maximum size is 5MB.', 422);
}

// Validate file type
$allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' // xlsx
];

$allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'doc', 'docx', 'xls', 'xlsx'];

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$originalExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($mimeType, $allowedMimeTypes) || !in_array($originalExtension, $allowedExtensions)) {
    errorResponse('Invalid file type. Allowed types: PDF, Images, Word, Excel.', 422);
}

// Generate a safe unique filename
$safeFilename = uniqid('upload_') . '_' . bin2hex(random_bytes(4)) . '.' . $originalExtension;
$destination = UPLOADS_DIR . '/' . $safeFilename;

if (move_uploaded_file($file['tmp_name'], $destination)) {
    generateResponse('File uploaded successfully.', [
        'filename' => $safeFilename,
        'path' => '/backend/uploads/' . $safeFilename
    ]);
} else {
    errorResponse('Failed to move uploaded file.', 500);
}
