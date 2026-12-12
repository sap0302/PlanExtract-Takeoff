import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnedItem } from "@/lib/api-auth";
import { z } from "zod";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = await requireOwnedItem(id);
    if (!result.ok) return result.response;

    return NextResponse.json(result.record);
  } catch (error) {
    console.error("Item GET error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    );
  }
}

const updateItemSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(500).nullable().optional(),
  measurementType: z.enum(["area", "count", "linear"]).optional(),
  system: z.enum(["water", "storm_drain", "wastewater", "other"]).optional(),
  quantity: z.number().min(0).max(999999).optional(),
  unit: z.enum(["SQ FT", "EA", "FT"]).optional(),
  confidence: z.enum(["high", "medium", "low"]).optional(),
  costEach: z.number().min(0).optional(),
  markupPercent: z.number().min(0).max(100).optional(),
  priceEach: z.number().min(0).optional(),
  priceTotal: z.number().min(0).optional(),
  // Audit & traceability fields
  sourcePages: z.string().nullable().optional(),
  sourceSheetId: z.string().max(50).nullable().optional(),
  quantityMethod: z.enum(["station_math", "callout", "schedule", "count", "scale_estimate"]).nullable().optional(),
  evidence: z.string().max(1000).nullable().optional(),
  assumptions: z.string().nullable().optional(),
  nodeRange: z.string().max(100).nullable().optional(),
  stationRange: z.string().max(100).nullable().optional(),
  isDemo: z.boolean().optional(),
  folderPath: z.string().max(100).nullable().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = await requireOwnedItem(id);
    if (!result.ok) return result.response;

    const body = await req.json();
    const parsed = updateItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.item.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Item update error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = await requireOwnedItem(id);
    if (!result.ok) return result.response;

    // The Item↔Measurement relation is onDelete: SetNull — deleting the
    // item alone would just unlink it, leaving the drawn shape sitting on the
    // plan. Delete its linked measurement(s) too so removing an item actually
    // removes what it was measured from.
    await prisma.$transaction(async (tx) => {
      await tx.measurement.deleteMany({ where: { itemId: id } });
      await tx.item.delete({ where: { id } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Item delete error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    );
  }
}
