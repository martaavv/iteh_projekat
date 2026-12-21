import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";
import { handleCreateAvailability } from "@/lib/api/availability-api";

export async function POST(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleCreateAvailability(
    request,
    auth.providerProfileId
  );
}