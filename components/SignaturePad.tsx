"use client";

import { useRef, forwardRef, useImperativeHandle } from "react";
import type { SignatureCanvasHandle } from "react-signature-canvas";
import SignatureCanvas from "react-signature-canvas";

export interface SignaturePadHandle {
  toDataURL: () => string | null;
  clear: () => void;
  isEmpty: () => boolean;
}

interface Props {
  label?: string;
}

const SignaturePad = forwardRef<SignaturePadHandle, Props>(({ label }, ref) => {
  const sigRef = useRef<SignatureCanvasHandle>(null);

  useImperativeHandle(ref, () => ({
    toDataURL: () => {
      if (!sigRef.current || sigRef.current.isEmpty()) return null;
      return sigRef.current
        .getTrimmedCanvas()
        .toDataURL("image/png");
    },
    clear: () => {
      sigRef.current?.clear();
    },
    isEmpty: () => {
      return sigRef.current?.isEmpty() ?? true;
    },
  }));

  return (
    <div className="flex flex-col w-full">
      {label && (
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          {label}
        </label>
      )}
      <div className="border border-gray-300 rounded bg-white w-full">
        <SignatureCanvas
          ref={sigRef}
          penColor="black"
          canvasProps={{
            className: "w-full h-20",
          }}
        />
      </div>
      <button
        type="button"
        onClick={() => sigRef.current?.clear()}
        className="text-[10px] text-red-500 hover:underline mt-0.5 self-end"
      >
        Clear
      </button>
    </div>
  );
});

SignaturePad.displayName = "SignaturePad";

export default SignaturePad;
