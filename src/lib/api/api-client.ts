export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);

    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (
    typeof options.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw error;
    }

    throw new ApiError(
      "Nije moguće uspostaviti vezu sa serverom.",
      0
    );
  }

  const data: unknown = await response
    .json()
    .catch(() => undefined);

  if (!response.ok) {
    let message = "Došlo je do greške.";

    if (response.status === 401) {
      message = "Potrebno je da se prijavite.";
    } else if (response.status === 403) {
      message = "Nemate dozvolu za ovu akciju.";
    } else if (response.status === 404) {
      message = "Traženi podatak nije pronađen.";
    } else if (response.status === 409) {
      message = "Zahtev je u konfliktu sa postojećim podacima.";
    } else if (response.status >= 500) {
      message = "Došlo je do greške na serveru.";
    }

    if (
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
    ) {
      message = data.error;
    }

    throw new ApiError(
      message,
      response.status
    );
  }

  if (data === undefined) {
    throw new ApiError(
      "Server je vratio neispravan odgovor.",
      response.status
    );
  }

  return data as T;
}