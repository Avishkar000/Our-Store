"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { sendShopkeeperOrderEmail } from "@/lib/email";
import { getOptionalCurrentProfile } from "@/lib/auth/profile";
import type { FormState } from "@/lib/action-state";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function placeOrderAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const productId = String(formData.get("productId") ?? "");
  const customerName = String(formData.get("customerName") ?? "").trim();
  const deliveryAddress = String(formData.get("deliveryAddress") ?? "").trim();
  const landmark = String(formData.get("landmark") ?? "").trim();
  const quantity = Math.floor(Number(formData.get("quantity")));

  if (!UUID_RE.test(productId)) return { error: "This product link is invalid. Please reopen the item." };
  if (customerName.length < 2 || customerName.length > 100) return { error: "Enter your full name." };
  if (deliveryAddress.length < 8 || deliveryAddress.length > 500) return { error: "Enter your complete delivery address." };
  if (landmark.length < 2 || landmark.length > 200) return { error: "Enter a nearby landmark." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return { error: "Choose a quantity between 1 and 20." };

  try {
    const profile = await getOptionalCurrentProfile();
    if (profile && profile.role !== "customer") {
      return { error: "This is a Seller Account. Sign out to place a guest order, or use a Customer Account." };
    }

    const result = await db.transaction(async (tx) => {
      const [product] = await tx
        .select()
        .from(products)
        .where(eq(products.id, productId))
        .for("update")
        .limit(1);

      if (!product) throw new Error("This item is no longer available.");
      if (product.stock < quantity) {
        throw new Error(product.stock === 0 ? "This item is out of stock." : `Only ${product.stock} item(s) are available.`);
      }

      const [order] = await tx
        .insert(orders)
        .values({
          userId: profile?.id ?? null,
          total: product.price * quantity,
          paymentMethod: "cod",
          paymentStatus: "cod_pending",
          shipName: customerName,
          shipPhone: "",
          shipAddress: deliveryAddress,
          shipCity: "",
          shipPincode: "",
          landmark,
        })
        .returning({ id: orders.id });

      if (!order) throw new Error("The order could not be created.");

      await tx.insert(orderItems).values({
        orderId: order.id,
        productId: product.id,
        sellerId: product.sellerId,
        title: product.title,
        thumbnail: product.thumbnail,
        price: product.price,
        quantity,
        status: "placed",
      });

      await tx
        .update(products)
        .set({ stock: product.stock - quantity, updatedAt: new Date() })
        .where(eq(products.id, product.id));

      return {
        id: order.id,
        total: product.price * quantity,
        sellerEmail: product.sellerEmail,
        sellerName: product.sellerName,
        productTitle: product.title,
        unitPrice: product.price,
      };
    });

    let notificationWarning: string | undefined;
    if (!result.sellerEmail) {
      notificationWarning = "The order is saved, but this older listing has no shopkeeper email address. The shopkeeper was not notified.";
    } else {
      const emailSent = await sendShopkeeperOrderEmail({
        to: result.sellerEmail,
        sellerName: result.sellerName,
        customerName,
        deliveryAddress,
        landmark,
        productTitle: result.productTitle,
        quantity,
        unitPrice: result.unitPrice,
        total: result.total,
        orderId: result.id,
      });
      if (!emailSent) {
        notificationWarning = "Your order is saved, but the email notification could not be sent. Please contact the shopkeeper separately.";
      }
    }

    revalidatePath("/");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/account");
    return {
      message: "Your order has been placed. Pay cash when it is delivered.",
      orderId: result.id,
      total: result.total,
      notificationWarning,
    };
  } catch (error) {
    console.error("Could not place order:", error);
    return { error: error instanceof Error ? error.message : "The order could not be placed. Please try again." };
  }
}
