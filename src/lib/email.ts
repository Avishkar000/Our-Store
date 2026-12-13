export type ShopkeeperOrderEmail = {
  to: string;
  sellerName: string;
  customerName: string;
  deliveryAddress: string;
  landmark: string;
  productTitle: string;
  quantity: number;
  unitPrice: number;
  total: number;
  orderId: string;
};

/**
 * Send a transactional order notification through Resend.
 * The Resend API key and verified sender address are server-only environment variables.
 */
export async function sendShopkeeperOrderEmail(details: ShopkeeperOrderEmail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    console.error("Order email is not configured: RESEND_API_KEY or RESEND_FROM_EMAIL is missing.");
    return false;
  }

  const money = (value: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

  const text = [
    `Hello ${details.sellerName},`,
    "",
    "You have received a new order on Our Store.",
    `Order number: ${details.orderId}`,
    `Product: ${details.productTitle}`,
    `Quantity: ${details.quantity}`,
    `Unit price: ${money(details.unitPrice)}`,
    `Total to collect (Cash on Delivery): ${money(details.total)}`,
    "",
    "CUSTOMER DETAILS",
    `Name: ${details.customerName}`,
    `Delivery address: ${details.deliveryAddress}`,
    `Landmark: ${details.landmark}`,
    "",
    "Please contact the customer using the delivery details provided at checkout and arrange delivery.",
    "Our Store order notification",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [details.to],
        subject: `New order: ${details.productTitle} · ${details.orderId.slice(0, 8)}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(`Resend could not send shopkeeper order email (HTTP ${response.status}).`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Could not send shopkeeper order email:", error instanceof Error ? error.message : "Unknown email error");
    return false;
  }
}
