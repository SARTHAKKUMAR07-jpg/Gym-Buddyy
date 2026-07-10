# Gym Buddy - Independent PHP REST API

This folder contains an independent PHP REST API module built for the Gym Buddy project. 
It operates completely separately from the existing Firebase architecture to demonstrate standalone backend REST API development.

## ⚠️ Important Rules

- **DO NOT** import Firebase SDK in this folder.
- **DO NOT** modify Firestore, Authentication, or existing React pages via these scripts.
- This backend exists alongside the existing app without affecting current functionality.

## Folder Structure

```
backend/
├── api/
│   ├── config.php          # Global config and error handling
│   ├── cors.php            # CORS and preflight request handlers
│   ├── helpers.php         # Reusable utilities (JSON responses, validation, etc.)
│   ├── contact.php         # Endpoint: Contact Form submissions
│   ├── newsletter.php      # Endpoint: Newsletter subscriptions
│   ├── feedback.php        # Endpoint: Student Feedback submissions
│   ├── upload.php          # Endpoint: File uploads (images, PDFs)
│   ├── create-order.php    # Endpoint: Razorpay order mock
│   └── verify-payment.php  # Endpoint: Razorpay verification mock
├── logs/                   # Stores local JSON databases for submissions
├── uploads/                # Stores uploaded files
└── README.md               # This documentation file
```

## Running the API Locally

You can use the built-in PHP development server to serve the API locally. Run this command from the `backend` directory:

```bash
php -S localhost:8000
```

The API will now be accessible at `http://localhost:8000/api/...`

## Available Endpoints

### 1. Contact Form
- **Endpoint**: `/api/contact.php`
- **Method**: `POST`
- **Payload (JSON)**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "subject": "Inquiry",
    "message": "Hello there!"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Contact form submitted successfully.",
    "data": { "id": "64c8d..." }
  }
  ```

### 2. Newsletter Subscription
- **Endpoint**: `/api/newsletter.php`
- **Method**: `POST`
- **Payload (JSON)**:
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Successfully subscribed to the newsletter.",
    "data": []
  }
  ```

### 3. Feedback Submission
- **Endpoint**: `/api/feedback.php`
- **Method**: `POST`
- **Payload (JSON)**:
  ```json
  {
    "studentName": "Jane Doe",
    "course": "Yoga Basics",
    "rating": 5,
    "review": "Great course!"
  }
  ```
- **Response**: `200 OK`

### 4. File Upload
- **Endpoint**: `/api/upload.php`
- **Method**: `POST` (multipart/form-data)
- **Payload**: Form-data with key `file` containing the file. Supported types: Images, PDFs, Word, Excel. Max size: 5MB.
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "File uploaded successfully.",
    "data": {
      "filename": "upload_64c8d_abcd.pdf",
      "path": "/backend/uploads/upload_64c8d_abcd.pdf"
    }
  }
  ```

### 5. Create Mock Order
- **Endpoint**: `/api/create-order.php`
- **Method**: `POST`
- **Payload (JSON)**:
  ```json
  {
    "amount": 50000,
    "currency": "INR"
  }
  ```
- **Response**: `200 OK`

### 6. Verify Mock Payment
- **Endpoint**: `/api/verify-payment.php`
- **Method**: `POST`
- **Payload (JSON)**:
  ```json
  {
    "razorpay_order_id": "order_123",
    "razorpay_payment_id": "pay_456",
    "razorpay_signature": "sig_789"
  }
  ```
- **Response**: `200 OK`

## Common Status Codes
- `200` - OK / Success
- `400` - Bad Request (Missing fields, validation failure)
- `405` - Method Not Allowed (Using GET instead of POST)
- `422` - Unprocessable Entity (Invalid email format, invalid file type)
- `500` - Internal Server Error
