"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import type { Condition, Gender, Product, SizeQuantity } from "@/lib/products";
import { ApiError } from "@/services/http";
import { productsService, type BulkImportFailure, type ProductInput } from "@/services/products.service";
import { conditions, editableCategories, genders } from "../product-form";

type ParsedRow = {
  rowNumber: number;
  input: ProductInput | null;
  errors: string[];
  raw: Record<string, string>;
};

type ImportResult = {
  createdCount: number;
  totalCount: number;
  failed: BulkImportFailure[];
};

const TEMPLATE_HEADERS = [
  "Name",
  "Brand",
  "Price",
  "OriginalPrice",
  "Category",
  "Gender",
  "Condition",
  "Colorway",
  "Description",
  "Sizes",
  "Featured",
];

const TEMPLATE_EXAMPLE_ROW = [
  "Nike Air Max 90",
  "Nike",
  "15000",
  "18000",
  "Running",
  "Men",
  "Excellent",
  "Black / White",
  "Barely worn, minor crease on toe box.",
  "8:5, 9:10, 10:6",
  "no",
];

function normalizeHeader(header: string) {
  return header.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildKeyMap(row: Record<string, unknown>) {
  const map: Record<string, string> = {};
  for (const key of Object.keys(row)) {
    map[normalizeHeader(key)] = key;
  }
  return map;
}

function field(row: Record<string, unknown>, keyMap: Record<string, string>, name: string) {
  const key = keyMap[name];
  if (!key) return "";
  const value = row[key];
  return value === undefined || value === null ? "" : String(value).trim();
}

function parseSizesCell(cell: string): { sizes: SizeQuantity[]; error?: string } {
  if (!cell.trim()) return { sizes: [] };
  const sizes: SizeQuantity[] = [];
  for (const part of cell.split(",")) {
    const chunk = part.trim();
    if (!chunk) continue;
    const [sizeRaw, qtyRaw] = chunk.split(":");
    const size = sizeRaw?.trim() ?? "";
    if (!size) return { sizes: [], error: `Unrecognized size entry "${chunk}" — use "8:20" format` };
    const quantity = Math.max(0, Number(qtyRaw) || 0);
    sizes.push({ size, quantity });
  }
  return { sizes };
}

function parseBoolean(cell: string) {
  return ["yes", "true", "1"].includes(cell.trim().toLowerCase());
}

function parseRow(raw: Record<string, unknown>, rowNumber: number): ParsedRow {
  const keyMap = buildKeyMap(raw);
  const name = field(raw, keyMap, "name");
  const brand = field(raw, keyMap, "brand");
  const priceStr = field(raw, keyMap, "price");
  const originalPriceStr = field(raw, keyMap, "originalprice");
  const category = field(raw, keyMap, "category");
  const genderStr = field(raw, keyMap, "gender") || "Unisex";
  const condition = field(raw, keyMap, "condition");
  const colorway = field(raw, keyMap, "colorway");
  const description = field(raw, keyMap, "description");
  const sizesCell = field(raw, keyMap, "sizes");
  const featuredCell = field(raw, keyMap, "featured");

  const rawDisplay: Record<string, string> = {
    Name: name,
    Brand: brand,
    Price: priceStr,
    Category: category,
    Gender: genderStr,
    Condition: condition,
    Sizes: sizesCell,
  };

  const errors: string[] = [];
  if (!name) errors.push("Name is required");
  if (!brand) errors.push("Brand is required");

  const price = Number(priceStr);
  if (!priceStr || Number.isNaN(price) || price <= 0) errors.push("Price must be a positive number");

  const originalPrice = originalPriceStr ? Number(originalPriceStr) : undefined;
  if (originalPriceStr && Number.isNaN(originalPrice)) errors.push("Original price must be a number");

  if (!category || !editableCategories.includes(category as Product["category"])) {
    errors.push(`Category must be one of: ${editableCategories.join(", ")}`);
  }
  if (!genders.includes(genderStr as Gender)) {
    errors.push(`Gender must be one of: ${genders.join(", ")}`);
  }
  if (!condition || !conditions.includes(condition as Condition)) {
    errors.push(`Condition must be one of: ${conditions.join(", ")}`);
  }

  const { sizes, error: sizesError } = parseSizesCell(sizesCell);
  if (sizesError) errors.push(sizesError);

  if (errors.length > 0) {
    return { rowNumber, input: null, errors, raw: rawDisplay };
  }

  const input: ProductInput = {
    name,
    brand,
    price,
    originalPrice: originalPrice && originalPrice > price ? originalPrice : null,
    sizes,
    condition: condition as Condition,
    category: category as Product["category"],
    colorway,
    gender: genderStr as Gender,
    description,
    details: [],
    featured: parseBoolean(featuredCell),
    isVisible: true,
  };

  return { rowNumber, input, errors: [], raw: rawDisplay };
}

function downloadTemplate() {
  const sheet = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, TEMPLATE_EXAMPLE_ROW]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Products");
  XLSX.writeFile(workbook, "rare-pair-product-template.xlsx");
}

export default function BulkImportPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const validRows = rows.filter((r) => r.input);
  const invalidRows = rows.filter((r) => !r.input);

  async function handleFile(file: File) {
    setParseError(null);
    setResult(null);
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) throw new Error("The file has no sheets");
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      if (data.length === 0) throw new Error("No rows found in the file");
      setRows(data.map((raw, i) => parseRow(raw, i + 2)));
    } catch (err) {
      setRows([]);
      setParseError(err instanceof Error ? err.message : "Failed to read the file");
    }
  }

  function reset() {
    setFileName("");
    setRows([]);
    setParseError(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function submitImport() {
    if (validRows.length === 0) return;
    setImporting(true);
    setParseError(null);
    try {
      const { created, failed } = await productsService.bulkCreate(
        validRows.map((r) => r.input as ProductInput),
      );
      setResult({ createdCount: created.length, totalCount: validRows.length, failed });
    } catch (err) {
      setParseError(err instanceof ApiError ? err.message : "Failed to import products");
    } finally {
      setImporting(false);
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
            Bulk Import
          </h1>
          <p className="mt-1 text-sm text-brown">
            Upload an .xlsx or .csv file to add many products at once. Media can be added
            afterwards from each product&rsquo;s edit screen.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadTemplate}
          className="rounded-full border border-paper bg-cream px-4 py-2 text-xs font-medium uppercase tracking-wide text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary"
        >
          Download Template
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-paper bg-beige p-6">
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-paper bg-cream px-6 py-10 text-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-brown/40">
            <path
              d="M12 16V4M12 4l-4 4M12 4l4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <div>
            <p className="text-sm font-medium text-charcoal">
              {fileName || "Choose a spreadsheet to upload"}
            </p>
            <p className="mt-0.5 text-xs text-brown/50">Accepted formats: .xlsx, .xls, .csv</p>
          </div>
          <label className="mt-1 flex cursor-pointer items-center gap-1.5 rounded-full border border-paper bg-beige px-4 py-2 text-xs font-medium text-charcoal shadow-sm transition-colors hover:border-secondary hover:text-secondary">
            {fileName ? "Choose a different file" : "Select File"}
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
          </label>
        </div>

        {parseError ? (
          <p className="mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{parseError}</p>
        ) : null}

        {rows.length > 0 ? (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-brown">
                {rows.length} row{rows.length === 1 ? "" : "s"} found &middot;{" "}
                <span className="font-medium text-forest">{validRows.length} ready</span>
                {invalidRows.length > 0 ? (
                  <>
                    {" "}
                    &middot; <span className="font-medium text-secondary">{invalidRows.length} need fixing</span>
                  </>
                ) : null}
              </p>
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-paper px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-brown transition-colors hover:border-charcoal/30"
              >
                Clear
              </button>
            </div>

            <div className="mt-3 max-h-[420px] overflow-auto rounded-xl border border-paper">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead className="sticky top-0 bg-beige">
                  <tr className="border-b border-paper text-left text-xs uppercase tracking-wide text-brown/70">
                    <th className="px-3 py-2 font-medium">Row</th>
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Brand</th>
                    <th className="px-3 py-2 font-medium">Price</th>
                    <th className="px-3 py-2 font-medium">Category</th>
                    <th className="px-3 py-2 font-medium">Condition</th>
                    <th className="px-3 py-2 font-medium">Sizes</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.rowNumber}
                      className={`border-b border-paper/60 last:border-0 ${!row.input ? "bg-secondary/5" : ""}`}
                    >
                      <td className="px-3 py-2 text-brown/60">{row.rowNumber}</td>
                      <td className="px-3 py-2 text-charcoal">{row.raw.Name || "—"}</td>
                      <td className="px-3 py-2 text-brown">{row.raw.Brand || "—"}</td>
                      <td className="px-3 py-2 text-brown">{row.raw.Price || "—"}</td>
                      <td className="px-3 py-2 text-brown">{row.raw.Category || "—"}</td>
                      <td className="px-3 py-2 text-brown">{row.raw.Condition || "—"}</td>
                      <td className="px-3 py-2 text-brown">{row.raw.Sizes || "—"}</td>
                      <td className="px-3 py-2">
                        {row.input ? (
                          <span className="rounded-full bg-forest/15 px-2 py-1 text-xs font-medium text-forest">
                            Ready
                          </span>
                        ) : (
                          <span
                            title={row.errors.join("; ")}
                            className="rounded-full bg-secondary/15 px-2 py-1 text-xs font-medium text-secondary"
                          >
                            {row.errors[0]}
                            {row.errors.length > 1 ? ` (+${row.errors.length - 1} more)` : ""}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-paper pt-6">
              <button
                type="button"
                onClick={submitImport}
                disabled={validRows.length === 0 || importing}
                className="rounded-full bg-secondary px-5 py-2.5 text-xs font-medium uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                {importing ? "Importing…" : `Import ${validRows.length} Product${validRows.length === 1 ? "" : "s"}`}
              </button>
            </div>
          </>
        ) : null}

        {result ? (
          <div className="mt-6 rounded-xl border border-paper bg-cream p-4">
            <p className="text-sm font-medium text-forest">
              Imported {result.createdCount} of {result.totalCount} products.
            </p>
            {result.failed.length > 0 ? (
              <ul className="mt-2 space-y-1 text-xs text-secondary">
                {result.failed.map((f) => (
                  <li key={f.row}>
                    Row {f.row} ({f.name}): {f.error}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-3">
              <Link
                href="/admin/products"
                className="text-xs font-medium uppercase tracking-wide text-charcoal hover:text-secondary"
              >
                View Products &rarr;
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
