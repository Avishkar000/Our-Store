"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { products } from "@/db/schema";
import { CATEGORIES } from "@/lib/constants";
import { deleteProductImage, uploadProductImage } from "@/lib/storage";
import type { FormState } from "@/lib/action-state";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function listProductAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const sellerName = String(formData.get("sellerName") ?? "").trim();
  const sellerEmail = String(formData.get("sellerEmail") ?? "").trim().toLowerCase();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const price = Math.round(Number(formData.get("price")));
  const stock = Math.floor(Number(formData.get("stock")));
  const thumbnail = String(formData.get("thumbnail") ?? "");

  if (sellerName.length < 2 || sellerName.length > 100) {
    return { error: "Enter your shop or seller name (2–100 characters)." };
  }
  if (sellerEmail.length > 254 || !EMAIL_RE.test(sellerEmail)) {
    return { error: "Enter a valid shopkeeper email address for order notifications." };
  }
  if (title.length < 2 || title.length > 150) {
    return { error: "Enter a product name (2–150 characters)." };
  }
  if (!CATEGORIES.some((item) => item.slug === category)) {
    return { error: "Choose a category." };
  }
  if (!Number.isFinite(price) || price < 1 || price > 10_000_000) {
    return { error: "Enter a valid price, starting at ₹1." };
  }
  if (!Number.isFinite(stock) || stock < 0 || stock > 100_000) {
    return { error: "Enter a valid stock quantity." };
  }
  if (thumbnail && (!thumbnail.startsWith("data:image/jpeg;base64,") || thumbnail.length > 1_400_000)) {
    return { error: "The product photo is invalid or too large. Please choose a smaller photo." };
  }

  let uploadedImageKey = "";
  try {
    if (thumbnail) uploadedImageKey = await uploadProductImage(thumbnail);

    const [created] = await db
      .insert(products)
      .values({
        sellerName,
        sellerEmail,
        title,
        description: description.slice(0, 3000),
        category,
        price,
        stock,
        thumbnail: uploadedImageKey,
      })
      .returning({ id: products.id });

    if (!created) throw new Error("The product row was not created.");

    revalidatePath("/");
    revalidatePath("/search");
    return { message: `“${title}” has been listed successfully. Order notifications will be sent to ${sellerEmail}.`, productId: created.id };
  } catch (error) {
    if (uploadedImageKey) await deleteProductImage(uploadedImageKey);
    console.error("Could not save product listing:", error);
    return { error: "The item could not be saved. Check the database and Neon Object Storage connection, then try again." };
  }
}
