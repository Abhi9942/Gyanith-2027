export const securityHeaders = {
  "strict-transport-security": "max-age=31536000",
  "permissions-policy": "microphone=(), geolocation=(self), camera=(self)",
  "content-security-policy":
    "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
  "content-security-policy-report-only":
    "default-src 'self'; img-src 'self' https: data: blob:; script-src 'self' https://accounts.google.com https://checkout.razorpay.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-src https:; connect-src 'self' https://accounts.google.com https://*.razorpay.com",
  "cache-control": "no-store",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin",
};
