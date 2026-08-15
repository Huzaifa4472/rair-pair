"use client";

import { useEffect, useMemo } from "react";
import {
  categories,
  type Condition,
  type Gender,
  type MediaItem,
  type Product,
} from "@/lib/products";
import { uploadsService } from "@/services/uploads.service";

export const conditions: Condition[] = ["Like New", "Excellent", "Good", "Fair"];
export const genders: Gender[] = ["Men", "Women", "Unisex"];
export const editableCategories = categories.filter((c) => c !== "All") as Product["category"][];

export const inputClasses =
  "mt-1 w-full rounded-lg border border-paper bg-cream px-3 py-2 text-sm text-charcoal shadow-sm placeholder:text-brown/40 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20";
export const selectClasses =
  "rounded-full border border-paper bg-cream px-4 py-2 text-sm font-medium text-charcoal shadow-sm outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/20";
export const labelClasses = "text-xs uppercase tracking-wide text-brown";

export function getThumbnail(product: Product) {
  return product.media?.find(
    (item): item is Extract<MediaItem, { type: "image" }> => item.type === "image",
  );
}

export type SizeRow = { size: string; quantity: string };

export type EditForm = {
  name: string;
  brand: string;
  price: string;
  sizes: SizeRow[];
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

export type AddForm = EditForm;

export const emptyAddForm: AddForm = {
  name: "",
  brand: "",
  price: "",
  sizes: [{ size: "", quantity: "1" }],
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

export function buildSizesForSave(rows: SizeRow[]) {
  return rows
    .map((r) => ({ size: r.size.trim(), quantity: Math.max(0, Number(r.quantity) || 0) }))
    .filter((s) => s.size);
}

export async function buildMediaForSave(form: EditForm): Promise<MediaItem[] | undefined> {
  const media: MediaItem[] = [];

  const videoSrc = form.videoFile
    ? (await uploadsService.upload(form.videoFile)).url
    : form.existingVideoUrl;
  const imageSrc = form.imageFile
    ? (await uploadsService.upload(form.imageFile)).url
    : form.existingImageUrl;

  if (videoSrc.trim()) media.push({ type: "video", src: videoSrc });
  if (imageSrc.trim()) media.push({ type: "image", src: imageSrc, original: true });

  form.existingGalleryUrls.forEach((src) => media.push({ type: "image", src }));
  for (const file of form.galleryFiles) {
    const uploaded = await uploadsService.upload(file);
    media.push({ type: "image", src: uploaded.url });
  }

  return media.length ? media : undefined;
}

export function MediaUploadField({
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

export function GalleryUploadField({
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

export function ProductFields({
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
        <SizesField rows={form.sizes} onChange={(sizes) => onChange({ ...form, sizes })} />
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

export function SizesField({
  rows,
  onChange,
}: {
  rows: SizeRow[];
  onChange: (rows: SizeRow[]) => void;
}) {
  function updateRow(index: number, patch: Partial<SizeRow>) {
    onChange(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function removeRow(index: number) {
    onChange(rows.filter((_, i) => i !== index));
  }

  function addRow() {
    onChange([...rows, { size: "", quantity: "1" }]);
  }

  return (
    <div>
      <label className={labelClasses}>Sizes &amp; Quantity</label>
      <p className="mt-0.5 text-[11px] text-brown/50">
        Enter each size you have (e.g. 8, 9, 10.5, or EU 42) and how many pieces are in stock for
        that size.
      </p>

      <div className="mt-3 flex flex-col gap-2">
        {rows.map((row, i) => {
          const compactInput =
            "mt-0.5 w-full rounded-md border border-paper bg-white px-2 py-1 text-xs text-charcoal shadow-sm placeholder:text-brown/40 outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary/20";
          return (
            <div key={i} className="rounded-xl border border-paper bg-cream p-2">
              <div className="flex items-end gap-1.5">
                <div className="w-16">
                  <label className="text-[10px] uppercase tracking-wide text-brown/50">
                    Size
                  </label>
                  <input
                    value={row.size}
                    onChange={(e) => updateRow(i, { size: e.target.value })}
                    placeholder="8"
                    className={compactInput}
                  />
                </div>
                <div className="w-16">
                  <label className="text-[10px] uppercase tracking-wide text-brown/50">
                    Pieces
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.quantity}
                    onChange={(e) => updateRow(i, { quantity: e.target.value })}
                    placeholder="0"
                    className={compactInput}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  aria-label="Remove size"
                  className="mb-0.5 shrink-0 rounded-full border border-paper bg-beige p-1.5 text-brown/60 shadow-sm transition-colors hover:border-charcoal/30 hover:text-charcoal"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              {row.size.trim() ? (
                <p className="mt-1.5 text-[11px] text-brown/60">
                  Size <span className="font-medium text-forest">{row.size}</span> will have{" "}
                  <span className="font-medium text-forest">{Number(row.quantity) || 0}</span>{" "}
                  {Number(row.quantity) === 1 ? "piece" : "pieces"} in stock.
                </p>
              ) : null}
            </div>
          );
        })}

        {rows.length === 0 ? (
          <p className="text-xs text-brown/50">No sizes added yet.</p>
        ) : null}

        <button
          type="button"
          onClick={addRow}
          className="flex w-fit items-center gap-1.5 rounded-full border border-dashed border-paper bg-cream px-3 py-1.5 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Add Size
        </button>
      </div>
    </div>
  );
}
