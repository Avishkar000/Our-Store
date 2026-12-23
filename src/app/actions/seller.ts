"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { products } from "@/db/schema";
import { CATEGORIES } from "@/lib/constants";
import { deleteProductImage, uploadProductImage } from "@/lib/storage";
import { getCurrentProfile } from "@/lib/auth/profile";
import type { FormState } from "@/lib/action-state";

export async function listProductAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const price = Math.round(Number(formData.get("price")));
  const stock = Math.floor(Number(formData.get("stock")));
  const thumbnail = String(formData.get("thumbnail") ?? "");

  let seller;
  try {
    seller = await getCurrentProfile();
  } catch {
    return { error: "Please sign in with a verified Seller Account before listing an item." };
  }
  if (!seller || seller.role !== "seller") {
    return { error: "Only verified Seller Accounts can publish product listings." };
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
        sellerId: seller.id,
        sellerName: seller.name,
        sellerEmail: seller.email,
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
    revalidatePath("/account");
    return {
      message: `“${title}” has been listed successfully. Order notifications will be sent to your account email.`,
      productId: created.id,
    };
  } catch (error) {
    if (uploadedImageKey) await deleteProductImage(uploadedImageKey);
    console.error("Could not save product listing:", error);
    return { error: "The item could not be saved. Check the database and Neon Object Storage connection, then try again." };
  }
}
