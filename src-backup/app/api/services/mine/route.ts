import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";
import { handleGetMyServices } from "@/lib/api/services-api";

export async function GET(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleGetMyServices(
    auth.providerProfileId
  );
}