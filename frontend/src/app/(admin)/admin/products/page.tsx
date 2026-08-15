"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/AdminModal";
import Loader from "@/components/Loader";
import {
  categories,
  formatPrice,
  getProductMedia,
  totalQuantity,
  type MediaItem,
  type Product,
} from "@/lib/products";
import { productsService } from "@/services/products.service";
import { ApiError } from "@/services/http";
import {
  buildMediaForSave,
  buildSizesForSave,
  conditions,
  genders,
  getThumbnail,
  GalleryUploadField,
  inputClasses,
  labelClasses,
  MediaUploadField,
  ProductFields,
  selectClasses,
  type EditForm,
} from "./product-form";

type OfferForm = {
  originalPrice: string;
  price: string;
};

export default function AdminProductsPage() {
  const [productList, setProductList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [conditionFilter, setConditionFilter] = useState<string>("All");
  const [genderFilter, setGenderFilter] = useState<string>("All");

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);

  const [offerProduct, setOfferProduct] = useState<Product | null>(null);
  const [offerForm, setOfferForm] = useState<OfferForm | null>(null);

  useEffect(() => {
    let cancelled = false;
    productsService
      .list({ includeHidden: true })
      .then((data) => {
        if (!cancelled) setProductList(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load products");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return productList.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (conditionFilter !== "All" && p.condition !== conditionFilter) return false;
      if (genderFilter !== "All" && p.gender !== genderFilter) return false;
      if (query && !p.name.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [productList, categoryFilter, conditionFilter, genderFilter, search]);

  function openEdit(product: Product) {
    const originalImage = product.media?.find(
      (item): item is Extract<MediaItem, { type: "image" }> =>
        item.type === "image" && Boolean(item.original),
    );
    const video = product.media?.find(
      (item): item is Extract<MediaItem, { type: "video" }> => item.type === "video",
    );
    const galleryImages = (product.media ?? [])
      .filter(
        (item): item is Extract<MediaItem, { type: "image" }> =>
          item.type === "image" && !item.original && item.src !== originalImage?.src,
      )
      .map((item) => item.src);
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      brand: product.brand,
      price: String(product.price),
      sizes: product.sizes.length
        ? product.sizes.map((s) => ({ size: s.size, quantity: String(s.quantity) }))
        : [{ size: "", quantity: "1" }],
      condition: product.condition,
      category: product.category,
      colorway: product.colorway,
      gender: product.gender,
      description: product.description,
      imageFile: null,
      videoFile: null,
      existingImageUrl: originalImage?.src ?? "",
      existingVideoUrl: video?.src ?? "",
      galleryFiles: [],
      existingGalleryUrls: galleryImages,
    });
  }

  function closeEdit() {
    setEditingProduct(null);
    setEditForm(null);
  }

  async function saveEdit() {
    if (!editingProduct || !editForm) return;
    setSaving(true);
    setError(null);
    try {
      const media = await buildMediaForSave(editForm);
      const updated = await productsService.update(editingProduct.id, {
        name: editForm.name,
        brand: editForm.brand,
        price: Number(editForm.price) || editingProduct.price,
        sizes: buildSizesForSave(editForm.sizes),
        condition: editForm.condition,
        category: editForm.category,
        colorway: editForm.colorway,
        gender: editForm.gender,
        description: editForm.description,
        media,
      });
      setProductList((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      closeEdit();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  function openOffer(product: Product) {
    setOfferProduct(product);
    setOfferForm({
      originalPrice: String(product.originalPrice ?? product.price),
      price: String(product.price),
    });
  }

  function closeOffer() {
    setOfferProduct(null);
    setOfferForm(null);
  }

  async function saveOffer() {
    if (!offerProduct || !offerForm) return;
    const original = Number(offerForm.originalPrice) || offerProduct.price;
    const sale = Number(offerForm.price) || offerProduct.price;
    setSaving(true);
    setError(null);
    try {
      const updated = await productsService.update(offerProduct.id, {
        price: sale,
        originalPrice: original > sale ? original : null,
      });
      setProductList((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      closeOffer();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update offer");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility(product: Product) {
    const previous = productList;
    setProductList((list) =>
      list.map((p) => (p.id === product.id ? { ...p, isVisible: !p.isVisible } : p)),
    );
    try {
      const updated = await productsService.update(product.id, { isVisible: !product.isVisible });
      setProductList((list) => list.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      setProductList(previous);
      setError(err instanceof ApiError ? err.message : "Failed to update product visibility");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-tight text-forest">
            Products
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-brown">
            {filtered.length} of {productList.length} listings
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/products/bulk-import"
            className="rounded-full border border-paper bg-cream px-5 py-2.5 font-display text-xs uppercase tracking-wide text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
          >
            Bulk Import
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-full bg-secondary px-5 py-2.5 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-paper bg-beige p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-[200px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brown/40">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
              <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-paper bg-cream py-2 pl-9 pr-4 text-sm text-charcoal shadow-sm outline-none transition-colors placeholder:text-brown/40 focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={selectClasses}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All Categories" : c}
            </option>
          ))}
        </select>

        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value)}
          className={selectClasses}
        >
          <option value="All">All Conditions</option>
          {conditions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          className={selectClasses}
        >
          <option value="All">All Genders</option>
          {genders.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-paper bg-beige">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-paper text-left text-xs uppercase tracking-wide text-brown/70">
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-3 py-3 font-medium">Category</th>
              <th className="px-3 py-3 font-medium">Condition</th>
              <th className="px-3 py-3 font-medium">Gender</th>
              <th className="px-3 py-3 text-right font-medium">Quantity</th>
              <th className="px-3 py-3 text-right font-medium">Price</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => {
              const thumb = getThumbnail(product);
              const isBlobThumb = thumb?.src.startsWith("blob:");
              const discount = product.originalPrice
                ? Math.round(100 - (product.price / product.originalPrice) * 100)
                : null;
              const qty = totalQuantity(product);
              return (
                <tr
                  key={product.id}
                  className={`border-b border-paper/60 last:border-0 ${!product.isVisible ? "opacity-50" : ""}`}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-paper">
                        {thumb ? (
                          isBlobThumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={thumb.src}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Image
                              src={thumb.src}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          )
                        ) : (
                          <div
                            className={`h-full w-full ${
                              getProductMedia(product).find((m) => m.type === "gradient")?.value ?? ""
                            }`}
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-charcoal">{product.name}</p>
                        <p className="truncate text-xs text-brown/60">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-brown">{product.category}</td>
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-olive px-2.5 py-1 text-xs font-medium text-cream shadow-sm">
                      {product.condition}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-brown">{product.gender}</td>
                  <td className="px-3 py-3 text-right">
                    <span className={qty === 0 ? "text-secondary" : "text-charcoal"}>{qty}</span>
                    <span className="ml-1 text-xs text-brown/50">
                      / {product.sizes.length} {product.sizes.length === 1 ? "size" : "sizes"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex flex-col items-end">
                      <span className="font-medium text-charcoal">{formatPrice(product.price)}</span>
                      {product.originalPrice ? (
                        <span className="flex items-center gap-1 text-xs text-brown/50">
                          <span className="line-through">{formatPrice(product.originalPrice)}</span>
                          {discount ? <span className="text-secondary">-{discount}%</span> : null}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${
                        product.isVisible ? "bg-forest text-cream" : "bg-charcoal/10 text-charcoal/60"
                      }`}
                    >
                      {product.isVisible ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-forest hover:text-forest"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openOffer(product)}
                        className="rounded-full bg-secondary/15 px-3 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-secondary hover:text-cream"
                      >
                        {product.originalPrice ? "Edit Offer" : "Add Offer"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVisibility(product)}
                        className="rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-charcoal/30"
                      >
                        {product.isVisible ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!loading && filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-sm text-brown/60">
                  No products match these filters.
                </td>
              </tr>
            ) : null}

            {loading ? (
              <tr>
                <td colSpan={8} className="px-5 py-8">
                  <Loader label="Loading products" size="sm" className="py-2" />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {editingProduct && editForm ? (
        <AdminModal title="Edit Product" onClose={closeEdit} size="lg">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr]">
            <div className="flex flex-row gap-3 lg:flex-col">
              <div className="flex-1">
                <MediaUploadField
                  label="Original Image (optional)"
                  accept="image/*"
                  kind="image"
                  file={editForm.imageFile}
                  existingUrl={editForm.existingImageUrl}
                  onChange={(file) => setEditForm({ ...editForm, imageFile: file })}
                />
              </div>
              <div className="flex-1">
                <MediaUploadField
                  label="Video (optional)"
                  accept="video/*"
                  kind="video"
                  file={editForm.videoFile}
                  existingUrl={editForm.existingVideoUrl}
                  onChange={(file) => setEditForm({ ...editForm, videoFile: file })}
                />
              </div>
            </div>

            <ProductFields form={editForm} onChange={setEditForm} />
          </div>

          <div className="mt-4 border-t border-paper pt-4">
            <GalleryUploadField
              files={editForm.galleryFiles}
              existingUrls={editForm.existingGalleryUrls}
              onFilesChange={(files) => setEditForm({ ...editForm, galleryFiles: files })}
              onRemoveExisting={(url) =>
                setEditForm({
                  ...editForm,
                  existingGalleryUrls: editForm.existingGalleryUrls.filter((u) => u !== url),
                })
              }
            />
          </div>
          <p className="mt-3 text-xs text-brown/60">
            Photos and video are optional — you can save now and add them later.
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeEdit}
              className="rounded-full border border-paper px-4 py-2 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveEdit}
              disabled={saving}
              className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </AdminModal>
      ) : null}

      {offerProduct && offerForm ? (
        <AdminModal title={`Add Offer — ${offerProduct.name}`} onClose={closeOffer}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>Original Price (PKR)</label>
              <input
                type="number"
                value={offerForm.originalPrice}
                onChange={(e) => setOfferForm({ ...offerForm, originalPrice: e.target.value })}
                className={inputClasses}
              />
            </div>
            <div>
              <label className={labelClasses}>Sale Price (PKR)</label>
              <input
                type="number"
                value={offerForm.price}
                onChange={(e) => setOfferForm({ ...offerForm, price: e.target.value })}
                className={inputClasses}
              />
            </div>
          </div>
          <p className="mt-3 text-xs text-brown/60">
            Customers will see the original price struck through with the discount
            percentage, same as the storefront.
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeOffer}
              className="rounded-full border border-paper px-4 py-2 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveOffer}
              disabled={saving}
              className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {saving ? "Saving…" : "Save Offer"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
