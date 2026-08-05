"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/AdminModal";
import {
  categories,
  formatPrice,
  products as initialProducts,
  type Condition,
  type Gender,
  type MediaItem,
  type Product,
} from "@/lib/products";

const conditions: Condition[] = ["Like New", "Excellent", "Good", "Fair"];
const genders: Gender[] = ["Men", "Women", "Unisex"];
const editableCategories = categories.filter((c) => c !== "All") as Product["category"][];

const inputClasses =
  "mt-1 w-full rounded-lg border border-paper bg-cream px-3 py-2 text-sm text-charcoal shadow-sm placeholder:text-brown/40 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20";
const selectClasses =
  "rounded-full border border-paper bg-cream px-4 py-2 text-sm font-medium text-charcoal shadow-sm outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20";
const labelClasses = "text-xs uppercase tracking-wide text-brown";

function getThumbnail(product: Product) {
  return product.media?.find(
    (item): item is Extract<MediaItem, { type: "image" }> => item.type === "image",
  );
}

type EditForm = {
  name: string;
  brand: string;
  price: string;
  size: string;
  condition: Condition;
  category: Product["category"];
  colorway: string;
  gender: Gender;
  description: string;
  imageFile: File | null;
  videoFile: File | null;
  existingImageUrl: string;
  existingVideoUrl: string;
  galleryFiles: File[];
  existingGalleryUrls: string[];
};

type OfferForm = {
  originalPrice: string;
  price: string;
};

type AddForm = EditForm;

const emptyAddForm: AddForm = {
  name: "",
  brand: "",
  price: "",
  size: "",
  condition: "Excellent",
  category: editableCategories[0],
  colorway: "",
  gender: "Unisex",
  description: "",
  imageFile: null,
  videoFile: null,
  existingImageUrl: "",
  existingVideoUrl: "",
  galleryFiles: [],
  existingGalleryUrls: [],
};

function buildMedia(form: EditForm): MediaItem[] | undefined {
  const media: MediaItem[] = [];
  const videoSrc = form.videoFile ? URL.createObjectURL(form.videoFile) : form.existingVideoUrl;
  const imageSrc = form.imageFile ? URL.createObjectURL(form.imageFile) : form.existingImageUrl;
  if (videoSrc.trim()) media.push({ type: "video", src: videoSrc });
  if (imageSrc.trim()) media.push({ type: "image", src: imageSrc, original: true });
  form.existingGalleryUrls.forEach((src) => media.push({ type: "image", src }));
  form.galleryFiles.forEach((file) => media.push({ type: "image", src: URL.createObjectURL(file) }));
  return media.length ? media : undefined;
}

const defaultProductImages = [
  "bg-gradient-to-br from-[#D46A2D] via-[#6E5843] to-[#1E3028]",
  "bg-gradient-to-tr from-[#1E3028] via-[#6E5843] to-[#D46A2D]",
  "bg-gradient-to-b from-[#D46A2D] via-[#294234] to-[#262626]",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function MediaUploadField({
  label,
  accept,
  file,
  existingUrl,
  kind,
  onChange,
}: {
  label: string;
  accept: string;
  file: File | null;
  existingUrl: string;
  kind: "image" | "video";
  onChange: (file: File | null) => void;
}) {
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const displayUrl = previewUrl ?? (existingUrl.trim() ? existingUrl : null);

  return (
    <div>
      <label className={labelClasses}>{label}</label>
      <div className="relative mt-1.5 flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-paper bg-beige">
        {displayUrl ? (
          kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={displayUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <video src={displayUrl} className="h-full w-full object-cover" muted />
          )
        ) : (
          <span className="flex flex-col items-center gap-1 text-brown/40">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 16V4M12 4l-4 4M12 4l4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-[11px]">No {kind} selected</span>
          </span>
        )}
      </div>

      <label className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary">
        {file ? "Change file" : existingUrl ? "Replace file" : "Upload file"}
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </label>
      {file ? (
        <p className="mt-1 truncate text-center text-[11px] text-brown/60">{file.name}</p>
      ) : null}
    </div>
  );
}

function GalleryUploadField({
  files,
  existingUrls,
  onFilesChange,
  onRemoveExisting,
}: {
  files: File[];
  existingUrls: string[];
  onFilesChange: (files: File[]) => void;
  onRemoveExisting: (url: string) => void;
}) {
  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  return (
    <div>
      <label className={labelClasses}>Gallery Photos (optional)</label>
      <p className="mt-0.5 text-[11px] text-brown/50">
        Extra angles of this exact item — separate from the original hero photo.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {existingUrls.map((url) => (
          <div
            key={url}
            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-paper bg-beige"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onRemoveExisting(url)}
              aria-label="Remove photo"
              className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-charcoal/70 text-cream"
            >
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ))}

        {previews.map((p, i) => (
          <div
            key={`${p.file.name}-${i}`}
            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-paper bg-beige"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onFilesChange(files.filter((_, idx) => idx !== i))}
              aria-label="Remove photo"
              className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-charcoal/70 text-cream"
            >
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ))}

        <label className="flex h-16 w-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-paper bg-cream text-brown/50 transition-colors hover:border-secondary hover:text-secondary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="text-[10px]">Add</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const newFiles = Array.from(e.target.files ?? []);
              onFilesChange([...files, ...newFiles]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </div>
  );
}

function ProductFields({
  form,
  onChange,
}: {
  form: EditForm;
  onChange: (form: EditForm) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className={labelClasses}>Name</label>
        <input
          value={form.name}
          onChange={(e) => onChange({ ...form, name: e.target.value })}
          placeholder="Nike Air Max 90"
          className={inputClasses}
        />
      </div>
      <div>
        <label className={labelClasses}>Brand</label>
        <input
          value={form.brand}
          onChange={(e) => onChange({ ...form, brand: e.target.value })}
          placeholder="Nike"
          className={inputClasses}
        />
      </div>
      <div>
        <label className={labelClasses}>Size</label>
        <input
          value={form.size}
          onChange={(e) => onChange({ ...form, size: e.target.value })}
          placeholder="EU 42"
          className={inputClasses}
        />
      </div>
      <div>
        <label className={labelClasses}>Price (PKR)</label>
        <input
          type="number"
          value={form.price}
          onChange={(e) => onChange({ ...form, price: e.target.value })}
          placeholder="10000"
          className={inputClasses}
        />
      </div>
      <div>
        <label className={labelClasses}>Colorway</label>
        <input
          value={form.colorway}
          onChange={(e) => onChange({ ...form, colorway: e.target.value })}
          placeholder="Black / White"
          className={inputClasses}
        />
      </div>
      <div>
        <label className={labelClasses}>Condition</label>
        <select
          value={form.condition}
          onChange={(e) => onChange({ ...form, condition: e.target.value as Condition })}
          className={`${inputClasses} bg-cream`}
        >
          {conditions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClasses}>Category</label>
        <select
          value={form.category}
          onChange={(e) => onChange({ ...form, category: e.target.value as Product["category"] })}
          className={`${inputClasses} bg-cream`}
        >
          {editableCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClasses}>Gender</label>
        <select
          value={form.gender}
          onChange={(e) => onChange({ ...form, gender: e.target.value as Gender })}
          className={`${inputClasses} bg-cream`}
        >
          {genders.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className={labelClasses}>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => onChange({ ...form, description: e.target.value })}
          rows={3}
          placeholder="Condition notes, styling details, anything a buyer should know."
          className={`${inputClasses} resize-none`}
        />
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  const [productList, setProductList] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [conditionFilter, setConditionFilter] = useState<string>("All");
  const [genderFilter, setGenderFilter] = useState<string>("All");

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);

  const [offerProduct, setOfferProduct] = useState<Product | null>(null);
  const [offerForm, setOfferForm] = useState<OfferForm | null>(null);

  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState<AddForm>(emptyAddForm);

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
      size: product.size,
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

  function saveEdit() {
    if (!editingProduct || !editForm) return;
    setProductList((list) =>
      list.map((p) =>
        p.id === editingProduct.id
          ? {
              ...p,
              name: editForm.name,
              brand: editForm.brand,
              price: Number(editForm.price) || p.price,
              size: editForm.size,
              condition: editForm.condition,
              category: editForm.category,
              colorway: editForm.colorway,
              gender: editForm.gender,
              description: editForm.description,
              media: buildMedia(editForm),
            }
          : p,
      ),
    );
    closeEdit();
  }

  function openAdd() {
    setAddForm(emptyAddForm);
    setIsAdding(true);
  }

  function closeAdd() {
    setIsAdding(false);
    setAddForm(emptyAddForm);
  }

  function saveAdd() {
    if (!addForm.name.trim() || !addForm.price.trim()) return;
    const newProduct: Product = {
      id: `local-${Date.now()}`,
      slug: slugify(addForm.name) || `product-${Date.now()}`,
      name: addForm.name.trim(),
      brand: addForm.brand.trim(),
      price: Number(addForm.price) || 0,
      size: addForm.size.trim(),
      condition: addForm.condition,
      category: addForm.category,
      colorway: addForm.colorway.trim(),
      gender: addForm.gender,
      description: addForm.description.trim(),
      details: [],
      images: defaultProductImages,
      media: buildMedia(addForm),
    };
    setProductList((list) => [newProduct, ...list]);
    closeAdd();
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

  function saveOffer() {
    if (!offerProduct || !offerForm) return;
    const original = Number(offerForm.originalPrice) || offerProduct.price;
    const sale = Number(offerForm.price) || offerProduct.price;
    setProductList((list) =>
      list.map((p) =>
        p.id === offerProduct.id
          ? { ...p, price: sale, originalPrice: original > sale ? original : undefined }
          : p,
      ),
    );
    closeOffer();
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
            <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-brown/50">
              Session only — not saved to a backend
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="rounded-full bg-secondary px-5 py-2.5 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
        >
          + Add Product
        </button>
      </div>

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
              <th className="px-3 py-3 text-right font-medium">Price</th>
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
              return (
                <tr key={product.id} className="border-b border-paper/60 last:border-0">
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
                          <div className={`h-full w-full ${product.images[0]}`} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-charcoal">{product.name}</p>
                        <p className="truncate text-xs text-brown/60">
                          {product.brand} &middot; {product.size}
                        </p>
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
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-brown/60">
                  No products match these filters.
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
              className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
            >
              Save Changes
            </button>
          </div>
        </AdminModal>
      ) : null}

      {isAdding ? (
        <AdminModal title="Add Product" onClose={closeAdd} size="lg">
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
          <p className="mt-3 text-xs text-brown/60">
            Photos and video are optional — a placeholder gradient thumbnail is used
            until you upload one.
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeAdd}
              className="rounded-full border border-paper px-4 py-2 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveAdd}
              disabled={!addForm.name.trim() || !addForm.price.trim()}
              className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 disabled:hover:shadow-sm"
            >
              Add Product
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
              className="rounded-full bg-secondary px-4 py-2 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
            >
              Save Offer
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
