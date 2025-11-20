import crypto from "crypto";

// We'll generate a simple HTML checkout form (POST) that mirrors typical SePay checkout forms.
// Uses merchant credentials from env: SEPAY_MERCHANT_ID, SEPAY_SECRET_KEY, optional SEPAY_VA_NUMBER

const MERCHANT_ID = process.env.SEPAY_MERCHANT_ID || "";
const SECRET_KEY = process.env.SEPAY_SECRET_KEY || "";
const DEFAULT_VA = process.env.SEPAY_VA_NUMBER || "";

function hmacSha256(data, key) {
  return crypto.createHmac("sha256", key).update(data).digest("hex");
}

// Create an HTML form for SePay checkout. The exact field names may need adjustment to SePay spec.
export function createSePayForm({ amount, orderId, buyer, currency = "VND", paymentMethod = "BANK_TRANSFER", description = "" }) {
  if (!MERCHANT_ID || !SECRET_KEY) {
    throw new Error("SePay merchant credentials not configured (SEPAY_MERCHANT_ID/SEPAY_SECRET_KEY)");
  }

  const invoice = `INV-${orderId}-${Date.now()}`;
  const va = DEFAULT_VA;

  // Build a canonical string to sign. This is a best-effort approach; adapt to SePay spec if needed.
  const signPayload = `merchant_id=${MERCHANT_ID}&invoice=${invoice}&amount=${amount}&currency=${currency}`;
  const signature = hmacSha256(signPayload, SECRET_KEY);

  const action = process.env.SEPAY_API_URL || ""; // use API URL as form action if provided

  const fields = {
    merchant_id: MERCHANT_ID,
    order_invoice_number: invoice,
    order_amount: String(amount),
    currency,
    payment_method: paymentMethod,
    operation: "PURCHASE",
    order_description: description || `Order #${orderId}`,
    payer_name: buyer.name || "",
    payer_phone: buyer.phone || "",
    payer_email: buyer.email || "",
    payer_address: buyer.address || "",
    virtual_account: va || "",
    signature,
  };

  const inputs = Object.entries(fields)
    .map(([k, v]) => `<input type="hidden" name="${k}" value="${escapeHtml(String(v))}" />`)
    .join("\n");

  // form auto-submits; the action is the SEPAY_API_URL if set, otherwise user will need to handle posting.
  const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>SePay Checkout</title></head>
<body>
  <form id="sepay_form" method="POST" action="${escapeHtml(action)}">
    ${inputs}
    <noscript>
      <p>JavaScript is required to proceed to payment. Click the button below to continue.</p>
      <button type="submit">Go to payment</button>
    </noscript>
  </form>
  <script>document.getElementById('sepay_form').submit();</script>
</body>
</html>`;

  return { formHtml: html };
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
