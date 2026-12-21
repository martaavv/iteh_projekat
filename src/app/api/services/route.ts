import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";
import { handleCreateService } from "@/lib/api/services-api";

export async function POST(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleCreateService(
    request,
    auth.providerProfileId
  );
}