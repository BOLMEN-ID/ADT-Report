"use client";

import { useState, useRef, useCallback } from "react";
import SignaturePad, { type SignaturePadHandle } from "@/components/SignaturePad";

type ServiceStatus = "" | "Closed" | "Not Complete" | "Reschedule" | "Pending";

interface FormData {
  memoNumber: string;
  address: string;
  userName: string;
  deviceDetail: string;
  devicePhoto: string | null;
  serviceStatus: ServiceStatus;
  issueDetails: string;
  resolution: string;
  engineerName: string;
  dateStart: string;
  dateEnd: string;
}

const COMPANY_NAME = "PT. Archie Data Technology";
const LOGO_PATH = "/logo.png";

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
  fullWidth,
}: {
  label?: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "" : ""}>
      <div className="border border-gray-300 rounded-lg p-3 h-full">
        {label && (
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            {label}
          </label>
        )}
        {children}
      </div>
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
    deviceDetail: "",
    devicePhoto: null,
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

  const handleDevicePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await toBase64(file);
    update("devicePhoto", b64);
  };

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
      const filename = `MSR-${memo}-${today}.pdf`;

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

  return (
    <main className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold text-center mb-8">
        Managed Service Report
      </h1>

      {/* ── SECTION 1: INFORMASI SERVIS ── */}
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
          <FieldBox label="Address" fullWidth>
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

      {/* ── SECTION 2: DEVICE DETAIL ── */}
      <section className="bg-white rounded-lg shadow p-5 mb-6">
        <SectionBadge label="Device Detail" />

        <div className="mb-4">
          <FieldBox label="Device Detail" fullWidth>
            <textarea
              className={textareaStyle}
              rows={3}
              placeholder="Merek / tipe / serial number device"
              value={form.deviceDetail}
              onChange={(e) => update("deviceDetail", e.target.value)}
            />
          </FieldBox>
        </div>

        <FieldBox label="Device Photo" fullWidth>
          <div className="flex flex-col items-center gap-3">
            {form.devicePhoto ? (
              <div className="relative">
                <img
                  src={form.devicePhoto}
                  alt="Device"
                  className="max-w-[8cm] max-h-[8cm] object-contain border rounded"
                />
                <button
                  type="button"
                  onClick={() => update("devicePhoto", null)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow"
                >
                  &times;
                </button>
              </div>
            ) : (
              <div className="w-[8cm] h-[6cm] border-2 border-dashed border-gray-400 rounded flex items-center justify-center text-gray-400 text-sm">
                Foto Device
              </div>
            )}
            <label className="cursor-pointer bg-gray-700 text-white text-xs px-4 py-1.5 rounded hover:bg-gray-800 transition-colors">
              Upload / Ambil Foto
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleDevicePhoto}
              />
            </label>
          </div>
        </FieldBox>
      </section>

      {/* ── SECTION 3: ISSUE & RESOLUTION ── */}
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

      {/* ── SECTION 4: TANDA TANGAN ── */}
      <section className="bg-white rounded-lg shadow p-5 mb-6">
        <SectionBadge label="Tanda Tangan" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-3 py-2 border-b border-gray-200">
              <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                Engineer
              </span>
            </div>
            <div className="p-4 flex flex-col items-center gap-2">
              <SignaturePad ref={sigEngineerRef} label="" />
              <div className="w-4/5 border-b border-gray-800 mt-1" />
              <span className="text-xs text-gray-600">
                {form.engineerName || "Nama Engineer"}
              </span>
              <span className="text-[10px] text-gray-400">
                {form.dateStart
                  ? new Date(form.dateStart).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "Tanggal"}
              </span>
            </div>
          </div>

          <div className="border border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-3 py-2 border-b border-gray-200">
              <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                User / Customer
              </span>
            </div>
            <div className="p-4 flex flex-col items-center gap-2">
              <SignaturePad ref={sigUserRef} label="" />
              <div className="w-4/5 border-b border-gray-800 mt-1" />
              <span className="text-xs text-gray-600">
                {form.userName || "Nama User"}
              </span>
              <span className="text-[10px] text-gray-400">
                {form.dateStart
                  ? new Date(form.dateStart).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "Tanggal"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── DOWNLOAD ── */}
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
