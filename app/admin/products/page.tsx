"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ProductItem, ProductImage } from "@/lib/store";
import { useFeedback } from "@/context/feedback-context";
import { compressImageFile } from "@/lib/image-compressor";
import {
  getProductsAction,
  createProductAction,
  updateProductAction,
  deleteProductAction,
  toggleProductPublishedAction,
} from "@/actions/products";
import { uploadProductMediaAction } from "@/actions/upload";
import { usePaginatedSearch } from "@/hooks/use-paginated-search";
import { SearchPagination } from "@/components/admin/search-pagination";
import {
  Plus,
  Cpu,
  ShieldCheck,
  ExternalLink,
  Upload,
  Pencil,
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  Camera,
  Package,
  X,
  Save,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { IconButton } from "@/components/admin/icon-button";
import { PageHeader } from "@/components/admin/page-header";
import { SkeletonCards, StateCard } from "@/components/admin/state-card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const MAX_IMAGES = 8;

export default function AdminProductsPage() {
  const { showSuccess, showError, showConfirm } = useFeedback();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [dialogMode, setDialogMode] = useState<"create" | "edit" | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    modelNumber: "",
    category: "",
    brand: "",
    capacity: "Commercial Grade",
    warranty: "1 Year Standard",
    description: "",
    keyFeatures: "",
    image: "/aeromax-hero.png",
    published: true,
  });
  const [formImages, setFormImages] = useState<ProductImage[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems: paginatedProducts,
    totalPages,
    totalFiltered,
  } = usePaginatedSearch(products, {
    searchableFields: ["title", "category", "brand", "capacity", "description"],
    pageSize: 9,
  });

  const fetchProducts = async () => {
    try {
      const res = await getProductsAction();
      if (res.success && res.data) {
        setProducts(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  };

  useEffect(() => {
    let ignore = false;
    getProductsAction().then((res) => {
      if (!ignore && res.success && res.data) {
        setProducts(res.data);
      }
      if (!ignore) {
        if (!res.success) setFailed(true);
        setLoading(false);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  const handleMultiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remaining = MAX_IMAGES - formImages.length;
    if (remaining <= 0) {
      showError({
        title: "Limit Reached",
        message: `You can upload up to ${MAX_IMAGES} photos per product.`,
      });
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remaining);
    setUploadingImage(true);

    try {
      const results = await Promise.all(
        filesToUpload.map(async (file) => {
          const optimizedFile = await compressImageFile(file);
          const fd = new FormData();
          fd.append("file", optimizedFile);
          return uploadProductMediaAction(fd);
        })
      );

      const newImages: ProductImage[] = [];
      let errorCount = 0;

      results.forEach((res) => {
        if (res.success && res.data) {
          const nextOrder = formImages.length + newImages.length;
          newImages.push({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            url: res.data.url,
            order: nextOrder,
            isPrimary: false,
          });
        } else {
          errorCount++;
        }
      });

      if (newImages.length > 0) {
        setFormImages((prev) => {
          const merged = [...prev, ...newImages];
          const hasPrimary = merged.some((i) => i.isPrimary);
          if (!hasPrimary && merged.length > 0) {
            merged[0].isPrimary = true;
          }
          return merged;
        });

        showSuccess({
          title: "Photos Uploaded",
          message: `${newImages.length} photo${newImages.length > 1 ? "s" : ""} uploaded successfully.${
            errorCount > 0 ? ` ${errorCount} photo failed.` : ""
          }`,
        });
      } else if (errorCount > 0) {
        showError({
          title: "Upload Failed",
          message: "Could not upload photos. Please check file formats and try again.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Upload Error",
        message: "Failed to upload files. Please try again.",
        details: String(err),
      });
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (imageId: string) => {
    setFormImages((prev) => {
      const remaining = prev.filter((i) => i.id !== imageId);
      if (remaining.length > 0) {
        const hasPrimary = remaining.some((i) => i.isPrimary);
        if (!hasPrimary) {
          remaining[0] = { ...remaining[0], isPrimary: true };
        }
      }
      return remaining.map((item, idx) => ({ ...item, order: idx }));
    });
  };

  const handleSetPrimary = (imageId: string) => {
    setFormImages((prev) =>
      prev.map((img) => ({ ...img, isPrimary: img.id === imageId }))
    );
  };

  const handleMoveImage = (imageId: string, direction: "left" | "right") => {
    setFormImages((prev) => {
      const arr = [...prev];
      const idx = arr.findIndex((i) => i.id === imageId);
      if (idx < 0) return prev;
      const swapIdx = direction === "left" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= arr.length) return prev;
      [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
      return arr.map((item, i) => ({ ...item, order: i }));
    });
  };

  const resetFormData = () => {
    setFormData({
      title: "",
      modelNumber: "",
      category: "",
      brand: "",
      capacity: "Commercial Grade",
      warranty: "1 Year Standard",
      description: "",
      keyFeatures: "",
      image: "/aeromax-hero.png",
      published: true,
    });
    setFormImages([]);
  };

  const handleOpenCreate = () => {
    resetFormData();
    setEditingSlug(null);
    setDialogMode("create");
  };

  const handleOpenEdit = (product: ProductItem) => {
    setFormData({
      title: product.title,
      modelNumber: product.modelNumber || "",
      category: product.category,
      brand: product.brand,
      capacity: product.capacity,
      warranty: product.warranty,
      description: product.description,
      keyFeatures: product.keyFeatures,
      image: product.image,
      published: product.published,
    });

    const productImages =
      product.images && product.images.length > 0
        ? [...product.images].sort((a, b) => a.order - b.order)
        : [{ id: "legacy-0", url: product.image || "/aeromax-hero.png", order: 0, isPrimary: true }];

    const hasPrimary = productImages.some((i) => i.isPrimary);
    if (!hasPrimary && productImages.length > 0) {
      productImages[0].isPrimary = true;
    }

    setFormImages(productImages);
    setEditingSlug(product.slug);
    setDialogMode("edit");
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const normalizedImages = formImages.map((img, idx) => ({
      ...img,
      order: idx,
    }));

    const primaryImg = normalizedImages.find((i) => i.isPrimary) ?? normalizedImages[0];
    const coverUrl = primaryImg?.url ?? formData.image ?? "/aeromax-hero.png";

    if (normalizedImages.length > 0 && !normalizedImages.some((i) => i.isPrimary)) {
      normalizedImages[0].isPrimary = true;
    }

    const payload = {
      ...formData,
      image: coverUrl,
      images: normalizedImages,
    };

    try {
      if (dialogMode === "edit" && editingSlug) {
        const res = await updateProductAction(editingSlug, payload);

        if (!res.success || !res.data) {
          showError({
            title: "Update Failed",
            message: res.error || "Could not update the product details.",
          });
        } else {
          showSuccess({
            title: "Product Updated",
            message: `"${res.data.title}" has been updated successfully.`,
          });
          setDialogMode(null);
          setEditingSlug(null);
          resetFormData();
          await fetchProducts();
        }
      } else {
        const res = await createProductAction(payload);

        if (!res.success || !res.data) {
          showError({
            title: "Failed to Add Product",
            message: res.error || "Could not save the new product.",
          });
        } else {
          showSuccess({
            title: "Product Added",
            message: `"${res.data.title}" has been added to the product line.`,
          });
          setDialogMode(null);
          resetFormData();
          await fetchProducts();
        }
      }
    } catch (err: unknown) {
      showError({
        title: "Action Error",
        message:
          dialogMode === "edit"
            ? "Failed to update product. Please try again."
            : "Failed to save product. Please try again.",
        details: String(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = (product: ProductItem) => {
    showConfirm({
      title: "Delete Product",
      message: `Are you sure you want to delete "${product.title}"? This cannot be undone.`,
      confirmLabel: "Delete Product",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res = await deleteProductAction(product.slug);

          if (res.success) {
            showSuccess({
              title: "Product Deleted",
              message: `"${product.title}" has been removed from the website.`,
            });
            await fetchProducts();
          } else {
            showError({
              title: "Delete Failed",
              message: res.error || "Failed to delete the product.",
            });
          }
        } catch (err: unknown) {
          showError({
            title: "Delete Error",
            message: "Failed to delete the product.",
            details: String(err),
          });
        }
      },
    });
  };

  const handleTogglePublished = async (slug: string, currentPublished: boolean) => {
    try {
      const res = await toggleProductPublishedAction(slug);

      if (res.success) {
        showSuccess({
          title: "Status Updated",
          message: `Product is now ${!currentPublished ? "Published (Visible on Website)" : "Draft (Hidden)"}.`,
        });
        await fetchProducts();
      } else {
        showError({
          title: "Update Failed",
          message: res.error || "Failed to change product visibility.",
        });
      }
    } catch (err: unknown) {
      showError({
        title: "Status Error",
        message: "Failed to update product visibility.",
        details: String(err),
      });
    }
  };

  const retryLoad = async () => {
    setFailed(false);
    setLoading(true);
    try {
      const res = await getProductsAction();
      if (res.success && res.data) {
        setProducts(res.data);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6 lg:space-y-8">
      {/* Header */}
      <PageHeader
        eyebrow="Product Management"
        title="Commercial Products"
        description="Manage the commercial product catalog shown on the website."
      >
        <IconButton
          icon={Plus}
          label="Add new product"
          showLabel
          tone="primary"
          onClick={handleOpenCreate}
        />
      </PageHeader>

      {/* Search & Pagination */}
      <SearchPagination
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={totalFiltered}
        pageSize={9}
        searchPlaceholder="Search products by title, category, brand, capacity..."
      />

      {/* Products Grid */}
      {loading && <SkeletonCards count={6} />}
      {!loading && failed && (
        <StateCard
          variant="error"
          title="Couldn't load products"
          message="Check your connection and try again."
          onRetry={retryLoad}
        />
      )}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {paginatedProducts.map((product) => (
          <div
            key={product.slug}
            className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-deep-purple/12 bg-white shadow-card transition-all hover:border-vibrant-purple/40 hover:shadow-card-hover motion-reduce:transition-none"
          >
            <div>
              <div className="relative h-48 w-full">
                <Image
                  src={product.image || "/aeromax-hero.png"}
                  alt={product.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute top-3 left-3">
                  {(product.images?.length ?? 0) > 0 && (
                    <span className="bg-warm-cream/85 backdrop-blur-sm border border-deep-purple/20 px-2 py-1 rounded-full text-[10px] font-mono text-vibrant-purple flex items-center gap-1">
                      <Camera className="h-3 w-3" /> {product.images!.length} Photos
                    </span>
                  )}
                </div>
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <Badge variant="amber" className="text-[10px] font-mono font-bold">
                    {product.brand}
                  </Badge>
                  <Badge variant={product.published ? "success" : "secondary"}>
                    {product.published ? "Published" : "Draft"}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-vibrant-purple block">
                    {product.category}
                  </span>
                  {product.modelNumber && (
                    <span className="font-mono text-[10px] text-deep-purple/80 bg-warm-cream border border-deep-purple/15 px-2 py-0.5 rounded">
                      {product.modelNumber}
                    </span>
                  )}
                </div>

                <h3 className="break-words text-lg font-display font-extrabold text-deep-purple sm:text-xl">{product.title}</h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-deep-purple/60">
                  <div className="flex items-center gap-1">
                    <Cpu className="h-3.5 w-3.5 text-vibrant-purple" />
                    <span>{product.capacity}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    <span>{product.warranty}</span>
                  </div>
                </div>

                <p className="text-xs text-deep-purple/60 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-deep-purple/10 p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <IconButton
                  icon={Pencil}
                  label="Edit product"
                  onClick={() => handleOpenEdit(product)}
                />
                <IconButton
                  icon={product.published ? EyeOff : CheckCircle2}
                  label={product.published ? "Unpublish (set to draft)" : "Publish product"}
                  tone={product.published ? "success" : "default"}
                  onClick={() => handleTogglePublished(product.slug, product.published)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/products/${product.slug}`}
                  target="_blank"
                  title="View live product"
                  aria-label="View live product"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-deep-purple/15 bg-white text-deep-purple/80 transition-all hover:border-vibrant-purple hover:bg-soft-lavender/20 hover:text-vibrant-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vibrant-purple/40 sm:h-9 sm:w-9"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
                <IconButton
                  icon={Trash2}
                  label="Delete product"
                  tone="danger"
                  onClick={() => handleDeleteProduct(product)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && !failed && paginatedProducts.length === 0 && (
        <div className="p-12 text-center bg-white shadow-card border border-deep-purple/15 rounded-2xl space-y-3">
          <Package className="h-10 w-10 text-deep-purple/40 mx-auto" />
          <p className="text-deep-purple/60 text-sm">
            {searchQuery
              ? `No products match "${searchQuery}". Try a different keyword.`
              : "No commercial products found. Click \"Add New Product\" to add one."}
          </p>
        </div>
      )}

      {/* Dialog for Add / Edit Product */}
      <Dialog
        open={dialogMode !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDialogMode(null);
            resetFormData();
          }
        }}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-h-[90vh] overflow-y-auto border-deep-purple/15 bg-white p-4 text-deep-purple shadow-card sm:max-w-2xl sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-display font-extrabold text-deep-purple">
              {dialogMode === "create" ? "Add New Commercial Product" : "Edit Commercial Product"}
            </DialogTitle>
            <DialogDescription className="text-xs text-deep-purple/60">
              Provide commercial specifications and upload gallery photos for this product.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitProduct} className="space-y-4 pt-2 sm:space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label htmlFor="product-field-1" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Product Name *
                </label>
                <input id="product-field-1"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Midea V8 Series VRF System"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="product-field-2" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Model No. (Optional)
                </label>
                <input id="product-field-2"
                  type="text"
                  value={formData.modelNumber}
                  onChange={(e) => setFormData({ ...formData, modelNumber: e.target.value })}
                  placeholder="e.g. V8-M880W-DC"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label htmlFor="product-field-3" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Category *
                </label>
                <input id="product-field-3"
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g. VRF & Central Air Conditioning"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="product-field-4" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Brand / Manufacturer *
                </label>
                <input id="product-field-4"
                  type="text"
                  required
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="e.g. Midea, Blue Star, Carrier"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="product-field-5" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Capacity / Rating
                </label>
                <input id="product-field-5"
                  type="text"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  placeholder="e.g. 88 HP Modular Capacity"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="product-field-6" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Warranty &amp; Support
              </label>
              <input id="product-field-6"
                type="text"
                value={formData.warranty}
                onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                placeholder="e.g. 5 Years Compressor Warranty"
                className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="product-field-7" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Product Description *
              </label>
              <textarea id="product-field-7"
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="High-efficiency commercial VRF air conditioning solution with HyperLink technology..."
                className="w-full p-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="product-field-8" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                Key Features &amp; Technical Capabilities (Enter each feature on a new line or separated by commas)
              </label>
              <textarea id="product-field-8"
                rows={4}
                value={formData.keyFeatures}
                onChange={(e) => setFormData({ ...formData, keyFeatures: e.target.value })}
                placeholder={`ShieldBox enclosed electrical architecture\nContinuous heating during defrost cycle\nUp to 1000m total refrigerant piping length\nSmart BMS cloud control & BacNet integration`}
                className="w-full p-3 text-base sm:text-sm bg-white border border-deep-purple/20 rounded-xl text-deep-purple placeholder:text-deep-purple/40 focus:outline-none focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/20 font-mono text-xs"
              />
            </div>

            <div className="flex min-h-11 items-center gap-2.5 rounded-xl border border-deep-purple/15 bg-warm-cream/60 p-3">
              <input
                id="productPublished"
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-4 h-4 accent-vibrant-purple rounded cursor-pointer"
              />
              <label htmlFor="productPublished" className="text-xs text-deep-purple/80 font-semibold cursor-pointer">
                Published (Visible in Catalog &amp; Landing Page)
              </label>
            </div>

            {/* Multi-Image Upload & Gallery Manager */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
                  Product Photos ({formImages.length}/{MAX_IMAGES})
                </label>
                {formImages.length < MAX_IMAGES && (
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-vibrant-purple hover:text-deep-purple transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImage ? "Uploading..." : "Upload Photos"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleMultiFileUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {formImages.length === 0 && !uploadingImage && (
                <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-deep-purple/20 rounded-lg cursor-pointer hover:border-vibrant-purple transition-colors">
                  <Camera className="h-8 w-8 text-deep-purple/60" />
                  <span className="text-xs text-deep-purple/60">Click or tap to upload product photos</span>
                  <span className="text-[10px] text-deep-purple/60">JPG, PNG, WebP — Max 10MB per photo</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleMultiFileUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              )}

              {uploadingImage && (
                <div className="flex items-center gap-2 p-3 bg-warm-cream/60 rounded-lg">
                  <Upload className="h-4 w-4 text-vibrant-purple animate-pulse" />
                  <span className="text-xs text-vibrant-purple">Uploading photos to cloud storage...</span>
                </div>
              )}

              {formImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {formImages.map((img, idx) => (
                    <div
                      key={img.id || `img-${idx}`}
                      className={`relative rounded-2xl overflow-hidden border-2 bg-warm-cream transition-all flex flex-col shadow-md ${
                        img.isPrimary
                          ? "border-vibrant-purple shadow-soft-lavender/30"
                          : "border-deep-purple/20 hover:border-deep-purple/15"
                      }`}
                    >
                      {/* Photo Preview */}
                      <div className="relative aspect-square w-full bg-warm-cream overflow-hidden group/photo">
                        <Image
                          src={img.url}
                          alt={`Product Photo ${idx + 1}`}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover"
                        />

                        {img.isPrimary ? (
                          <div className="absolute top-1.5 left-1.5 z-10 bg-deep-purple text-warm-cream px-2 py-0.5 rounded text-[10px] font-mono font-bold shadow-md flex items-center gap-1">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span>MAIN PHOTO</span>
                          </div>
                        ) : (
                          <span className="absolute top-1.5 left-1.5 z-10 bg-deep-purple/80 text-warm-cream px-1.5 py-0.5 rounded text-[10px] font-mono">
                            #{idx + 1}
                          </span>
                        )}

                        {/* Delete Button on Top Right of Image */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(img.id);
                          }}
                          className="absolute top-1.5 right-1.5 z-10 h-9 w-9 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow-lg active:scale-90 transition-all cursor-pointer"
                          title="Delete photo"
                          aria-label="Delete photo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Action Toolbar */}
                      <div className="p-1.5 bg-warm-cream border-t border-deep-purple/10 flex items-center justify-between gap-1">
                        <div>
                          {!img.isPrimary ? (
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(img.id)}
                              className="h-9 px-2.5 rounded bg-warm-cream hover:bg-soft-lavender hover:text-deep-purple text-deep-purple/80 text-[10px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                              title="Set as Main Photo"
                            >
                              <Star className="h-3 w-3" />
                              <span className="hidden min-[420px]:inline">Set Main</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-vibrant-purple font-semibold px-1">
                              Primary
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveImage(img.id, "left")}
                            disabled={idx === 0}
                            className="h-9 w-9 rounded bg-warm-cream hover:bg-soft-lavender/20 text-deep-purple/80 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center cursor-pointer transition-colors"
                            title="Move Earlier"
                            aria-label="Move photo earlier"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveImage(img.id, "right")}
                            disabled={idx === formImages.length - 1}
                            className="h-9 w-9 rounded bg-warm-cream hover:bg-soft-lavender/20 text-deep-purple/80 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center cursor-pointer transition-colors"
                            title="Move Later"
                            aria-label="Move photo later"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter className="flex flex-row items-center justify-end gap-2 border-t border-deep-purple/12 pt-4 sm:space-x-0">
              <IconButton
                icon={X}
                label="Cancel"
                showLabel
                onClick={() => {
                  setDialogMode(null);
                  resetFormData();
                }}
              />
              <IconButton
                type="submit"
                icon={Save}
                label={isSubmitting ? "Saving..." : dialogMode === "create" ? "Create product" : "Save changes"}
                showLabel
                tone="primary"
                loading={isSubmitting}
              />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
