"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { productsService } from "@/services/products.service";
import { ApiError } from "@/services/http";
import {
  buildMediaForSave,
  buildSizesForSave,
  emptyAddForm,
  GalleryUploadField,
  MediaUploadField,
  ProductFields,
  type AddForm,
} from "../product-form";

export default function AddProductPage() {
  const router = useRouter();
  const [addForm, setAddForm] = useState<AddForm>(emptyAddForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!addForm.name.trim() || !addForm.price.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const media = await buildMediaForSave(addForm);
      await productsService.create({
        name: addForm.name.trim(),
        brand: addForm.brand.trim(),
        price: Number(addForm.price) || 0,
        sizes: buildSizesForSave(addForm.sizes),
        condition: addForm.condition,
        category: addForm.category,
        colorway: addForm.colorway.trim(),
        gender: addForm.gender,
        description: addForm.description.trim(),
        details: [],
        media,
        isVisible: true,
      });
      router.push("/admin/products");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to add product");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="text-xs uppercase tracking-wide text-brown/60 transition-colors hover:text-secondary"
          >
            &larr; Back to Products
          </Link>
          <h1 className="mt-2 font-display text-3xl uppercase tracking-tight text-forest">
            Add Product
          </h1>
          <p className="mt-1 text-sm text-brown">
            List a new pair — photos and video are optional, a placeholder thumbnail is used until
            you upload one.
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
      ) : null}

      <div className="mt-6 rounded-2xl border border-paper bg-beige p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr]">
          <div className="flex flex-row gap-3 lg:flex-col">
            <div className="flex-1">
              <MediaUploadField
                label="Original Image (optional)"
                accept="image/*"
                kind="image"
                file={addForm.imageFile}
                existingUrl={addForm.existingImageUrl}
                onChange={(file) => setAddForm({ ...addForm, imageFile: file })}
              />
            </div>
            <div className="flex-1">
              <MediaUploadField
                label="Video (optional)"
                accept="video/*"
                kind="video"
                file={addForm.videoFile}
                existingUrl={addForm.existingVideoUrl}
                onChange={(file) => setAddForm({ ...addForm, videoFile: file })}
              />
            </div>
          </div>

          <ProductFields form={addForm} onChange={setAddForm} />
        </div>

        <div className="mt-4 border-t border-paper pt-4">
          <GalleryUploadField
            files={addForm.galleryFiles}
            existingUrls={addForm.existingGalleryUrls}
            onFilesChange={(files) => setAddForm({ ...addForm, galleryFiles: files })}
            onRemoveExisting={(url) =>
              setAddForm({
                ...addForm,
                existingGalleryUrls: addForm.existingGalleryUrls.filter((u) => u !== url),
              })
            }
          />
        </div>

        <div className="mt-6 flex justify-end gap-2 border-t border-paper pt-6">
          <Link
            href="/admin/products"
            className="rounded-full border border-paper px-4 py-2 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={save}
            disabled={!addForm.name.trim() || !addForm.price.trim() || saving}
            className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 disabled:hover:shadow-sm"
          >
            {saving ? "Adding…" : "Add Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
