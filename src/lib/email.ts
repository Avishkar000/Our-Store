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
 * Send a shopkeeper notification using a Google Apps Script web app.
 * The web app runs as the store owner's Google account and uses MailApp.
 * No Gmail App Password, SMTP password, or custom domain is required.
 */
export async function sendShopkeeperOrderEmail(details: ShopkeeperOrderEmail): Promise<boolean> {
  const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET;

  if (!endpoint || !secret) {
    console.error("Order email is not configured: GOOGLE_APPS_SCRIPT_URL or GOOGLE_APPS_SCRIPT_SECRET is missing.");
    return false;
  }

  // Only send to a single syntactically valid recipient address.
  const to = details.to.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    console.error("Order email was not sent because the shopkeeper email address is invalid.");
    return false;
  }

  const money = (value: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

  const subject = `New order: ${details.productTitle.replace(/[\r\n]+/g, " ").slice(0, 120)} · ${details.orderId.slice(0, 8)}`;
  const body = [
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
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        to,
        subject,
        body,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    const responseText = await response.text();
    let result: { ok?: boolean };
    try {
      result = JSON.parse(responseText) as { ok?: boolean };
    } catch {
      console.error(`Apps Script email endpoint returned an unexpected response (HTTP ${response.status}).`);
      return false;
    }

    if (!response.ok || result.ok !== true) {
      console.error(`Apps Script could not send shopkeeper order email (HTTP ${response.status}).`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Could not send shopkeeper order email:", error instanceof Error ? error.message : "Unknown email error");
    return false;
  }
}

/**
 * Send an account-recovery message through the same private Apps Script mailer
 * used for seller order notifications. Never send a password in email.
 */
export async function sendAccountRecoveryEmail(toInput: string, subjectInput: string, bodyInput: string): Promise<boolean> {
  const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET;
  const to = toInput.trim().toLowerCase();

  if (!endpoint || !secret || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return false;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        to,
        subject: subjectInput.replace(/[\r\n]+/g, " ").slice(0, 150),
        body: bodyInput.slice(0, 4000),
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    const responseText = await response.text();
    let result: { ok?: boolean };
    try {
      result = JSON.parse(responseText) as { ok?: boolean };
    } catch {
      return false;
    }
    return response.ok && result.ok === true;
  } catch (error) {
    console.error("Could not send account recovery email:", error instanceof Error ? error.message : "Unknown error");
    return false;
  }
}
