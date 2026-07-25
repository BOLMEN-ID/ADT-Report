declare module "react-signature-canvas" {
  import { ComponentProps } from "react";

  interface SignatureCanvasProps {
    penColor?: string;
    backgroundColor?: string;
    minWidth?: number;
    maxWidth?: number;
    velocityFilterWeight?: number;
    throttle?: number;
    minDistance?: number;
    dotSize?: number | (() => number);
    canvasProps?: ComponentProps<"canvas"> & {
      className?: string;
    };
    clearOnResize?: boolean;
    onBegin?: () => void;
    onEnd?: () => void;
  }

  export interface SignatureCanvasHandle {
    clear: () => void;
    isEmpty: () => boolean;
    toDataURL: (type?: string, encoderOptions?: number) => string;
    fromDataURL: (dataUrl: string) => void;
    getTrimmedCanvas: () => HTMLCanvasElement;
    getCanvas: () => HTMLCanvasElement;
    off: () => void;
    on: () => void;
  }

  const SignatureCanvas: React.ForwardRefExoticComponent<
    SignatureCanvasProps & React.RefAttributes<SignatureCanvasHandle>
  >;

  export default SignatureCanvas;
}
