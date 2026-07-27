"use client";

import { useState, useRef, useCallback } from "react";
import SignaturePad, { type SignaturePadHandle } from "@/components/SignaturePad";

type ServiceStatus = "" | "Closed" | "Not Complete" | "Reschedule" | "Pending";
type DeviceType = "" | "PC" | "Laptop" | "AIO";

interface DeviceDetail {
  type: DeviceType;
  serialNumber: string;
  brandName: string;
  series: string;
}

interface FormData {
  memoNumber: string;
  address: string;
  userName: string;
  deviceDetail: DeviceDetail;
  devicePhotos: string[];
  serviceStatus: ServiceStatus;
  issueDetails: string;
  resolution: string;
  engineerName: string;
  dateStart: string;
  dateEnd: string;
}

const COMPANY_NAME = "PT. Archie Data Technology";
const LOGO_PATH = "/logo.png";
const MAX_PHOTOS = 4;

const brandSuggestions = ["Lenovo", "Dell", "Acer", "Asus", "HP", "MSI", "Apple", "Samsung", "Toshiba", "Sony"];

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const statusOptions: ServiceStatus[] = [
  "Closed",
  "Not Complete",
  "Reschedule",
  "Pending",
];
async function fetchImageAsBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function formatDateIndonesia(dt: string): string {
  if (!dt) return "";
  try {
    const d = new Date(dt);
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    ];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  } catch {
    return dt;
  }
}

function SectionBadge({ label }: { label: string }) {
  return (
    <span className="inline-block bg-gray-200 text-gray-700 text-[10px] font-bold px-2.5 py-1 rounded mb-4 uppercase tracking-wider">
      {label}
    </span>
  );
}

function FieldBox({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-gray-300 rounded-lg p-3 h-full">
      {label && (
        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
          {label}
        </label>
      )}
      {children}
    </div>
  );
}

function ColoredBox({
  header,
  children,
}: {
  header: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden h-full">
      <div className="bg-gray-100 px-3 py-2 border-b border-gray-200">
        <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">
          {header}
        </span>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}
export default function Home() {
  const sigEngineerRef = useRef<SignaturePadHandle>(null);
  const sigUserRef = useRef<SignaturePadHandle>(null);

  const [form, setForm] = useState<FormData>({
    memoNumber: "",
    address: "",
    userName: "",
    deviceDetail: { type: "", serialNumber: "", brandName: "", series: "" },
    devicePhotos: [],
    serviceStatus: "",
    issueDetails: "",
    resolution: "",
    engineerName: "",
    dateStart: "",
    dateEnd: "",
  });

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateDeviceDetail = (field: keyof DeviceDetail, value: string) => {
    setForm((prev) => ({
      ...prev,
      deviceDetail: { ...prev.deviceDetail, [field]: value as any },
    }));
  };

  const handleDevicePhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const slots = MAX_PHOTOS - form.devicePhotos.length;
    if (slots <= 0) return;
    const batch = Array.from(files).slice(0, slots);
    const b64s = await Promise.all(batch.map(toBase64));
    setForm((prev) => ({
      ...prev,
      devicePhotos: [...prev.devicePhotos, ...b64s].slice(0, MAX_PHOTOS),
    }));
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    setForm((prev) => ({
      ...prev,
      devicePhotos: prev.devicePhotos.filter((_, i) => i !== index),
    }));
  };

  const remainingSlots = MAX_PHOTOS - form.devicePhotos.length;

  const handleDownload = useCallback(async () => {
    setPdfLoading(true);
    setPdfError(null);

    try {
      const sigEngineer = sigEngineerRef.current?.toDataURL() ?? null;
      const sigUser = sigUserRef.current?.toDataURL() ?? null;
      const logo = await fetchImageAsBase64(LOGO_PATH);

      const { pdf } = await import("@react-pdf/renderer");
      const { default: PDFDocument } = await import(
        "@/components/PDFDocument"
      );

      const doc = (
        <PDFDocument
          data={{
            ...form,
            companyName: COMPANY_NAME,
            logo,
            signatureEngineer: sigEngineer,
            signatureUser: sigUser,
          }}
        />
      );

      const instance = pdf(doc);
      const blob = await instance.toBlob();

      const memo = form.memoNumber.replace(/[^a-zA-Z0-9_-]/g, "") || "export";
      const today = new Date().toISOString().slice(0, 10);
      const filename = "MSR-" + memo + "-" + today + ".pdf";

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setPdfError(msg);
    } finally {
      setPdfLoading(false);
    }
  }, [form]);
  const inputStyle =
    "w-full border-0 p-0 text-sm bg-transparent focus:outline-none focus:ring-0 placeholder:text-gray-400";
  const textareaStyle =
    "w-full border-0 p-0 text-sm bg-transparent focus:outline-none focus:ring-0 resize-none placeholder:text-gray-400";
  const selectStyle =
    "w-full border-0 p-0 text-sm bg-transparent focus:outline-none focus:ring-0 cursor-pointer";

  const sigDateDisplay = form.dateStart
    ? formatDateIndonesia(form.dateStart)
    : "";

  return (
    <main className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold text-center mb-8">
        Managed Service Report
      </h1>

      {/* SECTION 1: INFORMASI SERVIS */}
      <section className="bg-white rounded-lg shadow p-5 mb-6">
        <SectionBadge label="Informasi Servis" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FieldBox label="Memo Number">
            <input
              className={inputStyle}
              placeholder="MSR-2026-001"
              value={form.memoNumber}
              onChange={(e) => update("memoNumber", e.target.value)}
            />
          </FieldBox>

          <FieldBox label="Service Status">
            <select
              className={selectStyle}
              value={form.serviceStatus}
              onChange={(e) =>
                update("serviceStatus", e.target.value as ServiceStatus)
              }
            >
              <option value="">-- Select --</option>
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </FieldBox>
        </div>

        <div className="mb-4">
          <FieldBox label="Address">
            <input
              className={inputStyle}
              placeholder="Jl. Contoh No. 123, Jakarta"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </FieldBox>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FieldBox label="User Name">
            <input
              className={inputStyle}
              placeholder="Budi Santoso"
              value={form.userName}
              onChange={(e) => update("userName", e.target.value)}
            />
          </FieldBox>

          <FieldBox label="Engineer Name">
            <input
              className={inputStyle}
              placeholder="Ahmad Rizki"
              value={form.engineerName}
              onChange={(e) => update("engineerName", e.target.value)}
            />
          </FieldBox>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldBox label="Date &amp; Time (Start)">
            <input
              type="datetime-local"
              className={inputStyle}
              value={form.dateStart}
              onChange={(e) => update("dateStart", e.target.value)}
            />
          </FieldBox>

          <FieldBox label="Date &amp; Time (End)">
            <input
              type="datetime-local"
              className={inputStyle}
              value={form.dateEnd}
              onChange={(e) => update("dateEnd", e.target.value)}
            />
          </FieldBox>
        </div>
      </section>
      {/* SECTION 2: DEVICE DETAIL */}
      <section className="bg-white rounded-lg shadow p-5 mb-6">
        <SectionBadge label="Device Detail" />

        <div className="mb-4">
          <FieldBox label="Device Type">
            <select
              className={selectStyle}
              value={form.deviceDetail.type}
              onChange={(e) =>
                updateDeviceDetail("type", e.target.value as DeviceType)
              }
            >
              <option value="">-- Pilih Type Device --</option>
              <option value="PC">PC</option>
              <option value="Laptop">Laptop</option>
              <option value="AIO">AIO</option>
            </select>
          </FieldBox>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <FieldBox label="Serial Number">
            <input
              className={inputStyle}
              placeholder="SN-XXXXXXXX"
              value={form.deviceDetail.serialNumber}
              onChange={(e) => updateDeviceDetail("serialNumber", e.target.value)}
            />
          </FieldBox>

          <FieldBox label="Brand Name">
            <input
              className={inputStyle}
              placeholder="Lenovo / Dell / dll"
              list="brand-suggestions"
              value={form.deviceDetail.brandName}
              onChange={(e) => updateDeviceDetail("brandName", e.target.value)}
            />
            <datalist id="brand-suggestions">
              {brandSuggestions.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </FieldBox>

          <FieldBox label="Type / Series">
            <input
              className={inputStyle}
              placeholder="Thinkpad X13 Gen 3"
              value={form.deviceDetail.series}
              onChange={(e) => updateDeviceDetail("series", e.target.value)}
            />
          </FieldBox>
        </div>

        {/* Device Photos */}
        <FieldBox label="Device Photos">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: MAX_PHOTOS }).map((_, idx) => (
              <div
                key={idx}
                className="relative aspect-square border-2 border-dashed border-gray-400 rounded-lg flex items-center justify-center text-gray-400 text-[10px] text-center overflow-hidden"
              >
                {form.devicePhotos[idx] ? (
                  <>
                    <img
                      src={form.devicePhotos[idx]}
                      alt={"Device " + (idx + 1)}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full w-4 h-4 text-[9px] flex items-center justify-center shadow"
                    >
                      &times;
                    </button>
                  </>
                ) : (
                  <span>Foto Device</span>
                )}
              </div>
            ))}
          </div>

          {remainingSlots > 0 && (
            <div className="mt-3 text-center">
              <label className="cursor-pointer bg-gray-700 text-white text-xs px-4 py-1.5 rounded hover:bg-gray-800 transition-colors">
                + Upload / Pilih Foto
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleDevicePhotos}
                />
              </label>
              <p className="text-[10px] text-gray-400 mt-1">
                {remainingSlots} slot tersisa (maks {MAX_PHOTOS} foto)
              </p>
            </div>
          )}
        </FieldBox>
      </section>
      {/* SECTION 3: ISSUE & RESOLUTION */}
      <section className="bg-white rounded-lg shadow p-5 mb-6">
        <SectionBadge label="Issue &amp; Resolution" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ColoredBox header="Issue Details">
            <textarea
              className={textareaStyle}
              rows={5}
              placeholder="Deskripsi masalah yang ditemukan"
              value={form.issueDetails}
              onChange={(e) => update("issueDetails", e.target.value)}
            />
          </ColoredBox>

          <ColoredBox header="Resolution">
            <textarea
              className={textareaStyle}
              rows={5}
              placeholder="Tindakan perbaikan yang dilakukan"
              value={form.resolution}
              onChange={(e) => update("resolution", e.target.value)}
            />
          </ColoredBox>
        </div>
      </section>

      {/* SECTION 4: TANDA TANGAN */}
      <section className="bg-white rounded-lg shadow p-5 mb-6">
        <SectionBadge label="Tanda Tangan" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* ENGINEER */}
          <div className="border border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-3 py-2 border-b border-gray-200">
              <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                Engineer
              </span>
            </div>
            <div className="p-4 flex flex-col items-center gap-2">
              <SignaturePad ref={sigEngineerRef} label="" />
              <div className="w-4/5 border-b border-gray-800 mt-1" />
              <input
                className="text-xs text-gray-700 text-center border-0 p-0 bg-transparent focus:outline-none focus:ring-0 w-4/5 placeholder:text-gray-400"
                placeholder="Nama Engineer"
                value={form.engineerName}
                onChange={(e) => update("engineerName", e.target.value)}
              />
              <span className={"text-[10px] " + (sigDateDisplay ? "text-gray-600" : "text-gray-400")}>
                {sigDateDisplay || "Belum diisi"}
              </span>
            </div>
          </div>

          {/* USER */}
          <div className="border border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-3 py-2 border-b border-gray-200">
              <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                User / Customer
              </span>
            </div>
            <div className="p-4 flex flex-col items-center gap-2">
              <SignaturePad ref={sigUserRef} label="" />
              <div className="w-4/5 border-b border-gray-800 mt-1" />
              <input
                className="text-xs text-gray-700 text-center border-0 p-0 bg-transparent focus:outline-none focus:ring-0 w-4/5 placeholder:text-gray-400"
                placeholder="Nama User / Customer"
                value={form.userName}
                onChange={(e) => update("userName", e.target.value)}
              />
              <span className={"text-[10px] " + (sigDateDisplay ? "text-gray-600" : "text-gray-400")}>
                {sigDateDisplay || "Belum diisi"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* DOWNLOAD */}
      <section className="text-center">
        {pdfError && (
          <p className="text-red-600 text-sm mb-3">
            Gagal generate PDF: {pdfError}
          </p>
        )}

        <button
          type="button"
          disabled={pdfLoading}
          onClick={handleDownload}
          className="bg-gray-800 hover:bg-gray-900 disabled:bg-gray-400 text-white font-semibold px-8 py-3 rounded-lg text-base transition-colors inline-flex items-center gap-2"
        >
          {pdfLoading ? (
            <>
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Generating PDF...
            </>
          ) : (
            "Download PDF"
          )}
        </button>
      </section>
    </main>
  );
}
