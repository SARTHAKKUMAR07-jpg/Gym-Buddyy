export const PHP_API_BASE = "http://localhost:8000/api";

/**
 * Helper to handle fetch responses and generic error throwing.
 */
async function handleResponse(response: Response) {
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = (data && data.message) || response.statusText;
    throw new Error(error);
  }

  return data;
}

/**
 * Submit contact form data to PHP API.
 */
export async function submitContact(contactData: { name: string; email: string; phone?: string; subject: string; message: string }) {
  const response = await fetch(`${PHP_API_BASE}/contact.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(contactData),
  });
  return handleResponse(response);
}

/**
 * Subscribe to newsletter via PHP API.
 */
export async function subscribeNewsletter(email: string) {
  const response = await fetch(`${PHP_API_BASE}/newsletter.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  return handleResponse(response);
}

/**
 * Submit feedback via PHP API.
 */
export async function submitFeedback(feedbackData: { studentName: string; course: string; rating: number | string; review: string }) {
  const response = await fetch(`${PHP_API_BASE}/feedback.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(feedbackData),
  });
  return handleResponse(response);
}

/**
 * Upload a file via PHP API.
 * Uses FormData as we're sending a file, not JSON.
 */
export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${PHP_API_BASE}/upload.php`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(response);
}

/**
 * Placeholder for creating a Razorpay order via PHP API.
 */
export async function createOrder(amount: number, currency: string = "INR") {
  const response = await fetch(`${PHP_API_BASE}/create-order.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, currency }),
  });
  return handleResponse(response);
}

/**
 * Placeholder for verifying a Razorpay payment via PHP API.
 */
export async function verifyPayment(paymentData: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
  const response = await fetch(`${PHP_API_BASE}/verify-payment.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(paymentData),
  });
  return handleResponse(response);
}
