import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";

import {
  handleUpdateService,
  handleDeleteService,
} from "@/lib/api/services-api";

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

  return handleUpdateService(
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

  return handleDeleteService(
    id,
    auth.providerProfileId
  );
}