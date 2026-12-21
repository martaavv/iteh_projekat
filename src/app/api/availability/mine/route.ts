import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";
import { handleGetMyAvailability } from "@/lib/api/availability-api";

export async function GET(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleGetMyAvailability(
    auth.providerProfileId
  );
}