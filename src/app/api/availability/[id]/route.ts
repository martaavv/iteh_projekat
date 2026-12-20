import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";

import {
  handleUpdateAvailability,
  handleDeleteAvailability,
} from "@/lib/api/availability-api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  const { id } = await context.params;

  return handleUpdateAvailability(
    request,
    id,
    auth.providerProfileId
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  const { id } = await context.params;

  return handleDeleteAvailability(
    id,
    auth.providerProfileId
  );
}