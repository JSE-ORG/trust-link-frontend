import type { RefObject } from "react";
import { useRef } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/QrCode";
import { downloadQrCodeAsSvg } from "@/lib/utils/downloadQrCode";

export interface EscrowLinkQRCodeProps {
  url: string;
  qrRef?: RefObject<HTMLDivElement | null>;
  size?: number;
  label?: string;
}

export default function EscrowLinkQRCode({
  url,
  qrRef,
  size = 160,
  label = "QR code for payment",
}: EscrowLinkQRCodeProps) {
  const fallbackQrRef = useRef<HTMLDivElement>(null);

  const downloadSvg = () => {
    try {
      downloadQrCodeAsSvg(
        (qrRef ?? fallbackQrRef).current?.querySelector("svg"),
        "qr-code.svg"
      );
      toast.success("SVG QR code downloaded");
    } catch {
      toast.error("Could not download QR code. Please try again.");
    }
  };

  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-3">
      <div
        ref={qrRef ?? fallbackQrRef}
        className="rounded-3xl border border-zinc-100 bg-white p-4 shadow-inner dark:border-zinc-800"
      >
        <QrCode value={url} size={size} label={label} />
      </div>
      <Button variant="outline" size="sm" onClick={downloadSvg}>
        Download SVG
      </Button>
    </div>
  );
}
