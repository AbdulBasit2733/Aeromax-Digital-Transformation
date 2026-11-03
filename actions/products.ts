"use server";

import { revalidatePath } from "next/cache";
import { store, ProductItem, ProductImage } from "@/lib/store";
import { deleteMultipleFromSupabaseStorage } from "@/lib/supabase";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export interface CreateProductInput {
  title: string;
  category: string;
  brand: string;
  modelNumber?: string;
  capacity?: string;
  warranty?: string;
  description?: string;
  keyFeatures?: string;
  image?: string;
  images?: ProductImage[];
  published?: boolean;
}

/**
 * Server Action: Fetch all products
 */
export async function getProductsAction(): Promise<ActionResult<ProductItem[]>> {
  try {
    const products = await store.getProducts();
    return { success: true, data: products };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load products.",
    };
  }
}

/**
 * Server Action: Fetch a single product by slug
 */
export async function getProductBySlugAction(
  slug: string
): Promise<ActionResult<ProductItem>> {
  try {
    if (!slug) {
      return { success: false, error: "Product slug is required." };
    }
    const product = await store.getProductBySlug(slug);
    if (!product) {
      return { success: false, error: "Product not found." };
    }
    return { success: true, data: product };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load product details.",
    };
  }
}

/**
 * Server Action: Create a new commercial product
 */
export async function createProductAction(
  input: CreateProductInput
): Promise<ActionResult<ProductItem>> {
  try {
    await assertAdminSession();
    const { title, category, brand, modelNumber, capacity, warranty, description, keyFeatures, image, images, published } = input;

    if (!title || !category || !brand) {
      return {
        success: false,
        error: "Product title, category, and brand are required.",
      };
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const primaryImage = image || "/aeromax-hero.png";
    const productImages: ProductImage[] =
      images && images.length > 0
        ? images.map((img, idx) => ({
            ...img,
            order: idx,
            isPrimary: img.isPrimary ?? (idx === 0),
          }))
        : [{ id: `img-${Date.now()}`, url: primaryImage, order: 0, isPrimary: true }];

    const coverUrl = productImages.find((i) => i.isPrimary)?.url ?? productImages[0]?.url ?? primaryImage;

    const newProduct: ProductItem = {
      slug,
      title: title.trim(),
      modelNumber: modelNumber ? String(modelNumber).trim() : undefined,
      category: category.trim(),
      brand: brand.trim(),
      capacity: capacity ? String(capacity).trim() : "Commercial Grade",
      warranty: warranty ? String(warranty).trim() : "1 Year Standard",
      description: description ? String(description).trim() : "Engineered for high-efficiency commercial cooling and ventilation.",
      keyFeatures: keyFeatures ? String(keyFeatures).trim() : "Heavy-duty build, energy saving inverter performance, complete testing sign-off.",
      image: coverUrl,
      images: productImages,
      published: published !== undefined ? published : true,
    };

    const saved = await store.addProduct(newProduct);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return { success: true, data: saved };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create product.",
    };
  }
}

/**
 * Server Action: Update an existing product
 */
export async function updateProductAction(
  slug: string,
  input: Partial<CreateProductInput>
): Promise<ActionResult<ProductItem>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Product slug is required." };
    }

    const updates: Partial<Omit<ProductItem, "slug">> = {};
    if (input.title !== undefined) updates.title = input.title.trim();
    if (input.category !== undefined) updates.category = input.category.trim();
    if (input.brand !== undefined) updates.brand = input.brand.trim();
    if (input.modelNumber !== undefined) updates.modelNumber = input.modelNumber ? input.modelNumber.trim() : undefined;
    if (input.capacity !== undefined) updates.capacity = input.capacity.trim();
    if (input.warranty !== undefined) updates.warranty = input.warranty.trim();
    if (input.description !== undefined) updates.description = input.description.trim();
    if (input.keyFeatures !== undefined) updates.keyFeatures = input.keyFeatures.trim();
    if (input.published !== undefined) updates.published = Boolean(input.published);

    if (input.images !== undefined) {
      const normalizedImages = input.images.map((img, idx) => ({
        ...img,
        order: idx,
        isPrimary: img.isPrimary ?? (idx === 0),
      }));

      // Ensure at least one is marked primary
      const hasPrimary = normalizedImages.some((i) => i.isPrimary);
      if (!hasPrimary && normalizedImages.length > 0) {
        normalizedImages[0].isPrimary = true;
      }

      updates.images = normalizedImages;

      // Update cover image to the primary image URL
      const primary = normalizedImages.find((i) => i.isPrimary);
      if (primary) {
        updates.image = primary.url;
      }
    } else if (input.image !== undefined) {
      updates.image = input.image;
    }

    const updated = await store.updateProduct(slug, updates);
    if (!updated) {
      return { success: false, error: "Product not found or update failed." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return { success: true, data: updated };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update product.",
    };
  }
}

/**
 * Server Action: Delete a product
 */
export async function deleteProductAction(
  slug: string
): Promise<ActionResult<{ deleted: boolean }>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Product slug is required." };
    }

    const existingProduct = await store.getProductBySlug(slug);

    if (existingProduct?.images && existingProduct.images.length > 0) {
      const urlsToDelete = existingProduct.images
        .map((img) => img.url)
        .filter((url) => !url.startsWith("/"));

      if (urlsToDelete.length > 0) {
        try {
          await deleteMultipleFromSupabaseStorage(urlsToDelete);
        } catch (cleanupErr) {
          console.warn("Storage cleanup notice for deleted product:", cleanupErr);
        }
      }
    }

    const success = await store.deleteProduct(slug);
    if (!success) {
      return { success: false, error: "Product not found or delete failed." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return { success: true, data: { deleted: true } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete product.",
    };
  }
}

/**
 * Server Action: Toggle published status
 */
export async function toggleProductPublishedAction(
  slug: string
): Promise<ActionResult<ProductItem>> {
  try {
    await assertAdminSession();
    if (!slug) {
      return { success: false, error: "Product slug is required." };
    }

    const product = await store.getProductBySlug(slug);
    if (!product) {
      return { success: false, error: "Product not found." };
    }

    const updated = await store.updateProduct(slug, {
      published: !product.published,
    });

    if (!updated) {
      return { success: false, error: "Failed to toggle published status." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return { success: true, data: updated };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to toggle status.",
    };
  }
}
