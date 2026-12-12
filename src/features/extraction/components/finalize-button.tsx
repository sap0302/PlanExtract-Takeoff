"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface FinalizeButtonProps {
  extractionId: string;
  finalized: boolean;
}

export function FinalizeButton({
  extractionId,
  finalized: initialFinalized,
}: FinalizeButtonProps) {
  const [finalized, setFinalized] = useState(initialFinalized);
  const [loading, setLoading] = useState(false);

  const handleFinalize = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/extractions/${extractionId}/finalize`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to finalize");
      }
      setFinalized(true);
      toast.success("Takeoff finalized");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to finalize");
    } finally {
      setLoading(false);
    }
  };

  if (finalized) {
    return (
      <span className="text-xs text-green-600 font-medium px-2 py-1 self-center">
        Finalized
      </span>
    );
  }

  return (
    <Button
      variant="outline"
      onClick={handleFinalize}
      disabled={loading}
      title="Mark this takeoff as reviewed"
    >
      {loading ? "Finalizing..." : "Finalize"}
    </Button>
  );
}
