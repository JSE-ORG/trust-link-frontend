"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type EventKey = "funded" | "shipped" | "delivered" | "disputed" | "completed";

const DEFAULT_TX_HASH =
  "a3f9c2e8b1d470f6e2a9c4b8d1e7f3a5c9b2d6e8f1a4c7b0d3e6f9a2c5b8e1d4";

/** Sample transaction detail card shown inside the email body. */
export function TransactionDetails({
  eventKey,
  txHash = DEFAULT_TX_HASH,
}: {
  eventKey: EventKey;
  txHash?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(txHash);
      setCopied(true);
      toast.success("Transaction hash copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy transaction hash");
    }
  };

  const truncatedHash =
    txHash.length > 16 ? `${txHash.slice(0, 8)}...${txHash.slice(-8)}` : txHash;

  return (
    <div
      style={{
        backgroundColor: "#f9f9f9",
        border: "1px solid #e5e5e5",
        borderRadius: "8px",
        padding: "16px",
        marginBottom: "16px",
      }}
    >
      <div
        style={{
          fontSize: "12px",
          color: "#888888",
          marginBottom: "8px",
          textTransform: "uppercase",
          letterSpacing: "0.5px",
        }}
      >
        Transaction Details
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "14px",
          color: "#333333",
          marginBottom: "4px",
        }}
      >
        <span>Escrow ID</span>
        <span style={{ fontFamily: "monospace" }}>#TL-2026-0847</span>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "14px",
          color: "#333333",
          marginBottom: "4px",
        }}
      >
        <span>Tx Hash</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <span style={{ fontFamily: "monospace" }} title={txHash}>
            {truncatedHash}
          </span>
          <button
            type="button"
            onClick={handleCopyHash}
            aria-label="Copy transaction hash"
            title="Copy transaction hash"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2px",
              borderRadius: "4px",
              border: "none",
              background: "transparent",
              color: "#555555",
              cursor: "pointer",
            }}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </span>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "14px",
          color: "#333333",
          marginBottom: "4px",
        }}
      >
        <span>Amount</span>
        <span style={{ fontWeight: 600 }}>$1,250.00</span>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "14px",
          color: "#333333",
        }}
      >
        <span>Status</span>
        <span
          style={{
            backgroundColor: "#e8f5e9",
            color: "#2e7d32",
            padding: "2px 8px",
            borderRadius: "4px",
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
          }}
        >
          {eventKey}
        </span>
      </div>
    </div>
  );
}
