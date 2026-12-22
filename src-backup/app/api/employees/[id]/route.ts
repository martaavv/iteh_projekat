import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";

import {
  handleUpdateEmployee,
  handleDeleteEmployee,
} from "@/lib/api/employees-api";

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

  return handleUpdateEmployee(
    request,
    id,
    auth.providerProfileId,
    auth.role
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

  return handleDeleteEmployee(
    id,
    auth.providerProfileId,
    auth.role
  );
}