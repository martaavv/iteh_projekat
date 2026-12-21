import { NextRequest } from "next/server";
import { requireProvider } from "@/lib/api/provider-auth";

import {
  handleCreateEmployee,
  handleGetMyEmployees,
} from "@/lib/api/employees-api";

export async function GET(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleGetMyEmployees(
    auth.providerProfileId,
    auth.role
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleCreateEmployee(
    request,
    auth.providerProfileId,
    auth.role
  );
}