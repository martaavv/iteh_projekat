import { NextResponse } from "next/server";

export function apiError(
  message: string,
  status: number
) {
  return NextResponse.json(
    { error: message },
    { status }
  );
}

export function apiSuccess<T>(
  data: T,
  status = 200
) {
  return NextResponse.json(data, { status });
}

export function parseId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

export async function readJson(request: Request) {
  try {
    const data: unknown = await request.json();

    return {
      success: true,
      data,
    } as const;
  } catch {
    return {
      success: false,
      response: apiError(
        "Neispravan JSON zahtev.",
        400
      ),
    } as const;
  }
}

export function handleApiError(error: unknown) {
  console.error("Greška u provider API-ju:", error);

  return apiError(
    "Došlo je do greške na serveru.",
    500
  );
}