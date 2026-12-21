import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { unstable_rethrow } from "next/navigation";
import { db } from "@/db";
import { profilProvajdera } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

import {
  apiError,
  handleApiError,
} from "@/lib/api/provider-api";

type ProviderRole =
  | "SAMOSTALAC"
  | "USLUZNO PREDUZECE";

type ProviderAuthResult =
  | {
      success: true;
      providerProfileId: number;
      role: ProviderRole;
    }
  | {
      success: false;
      response: ReturnType<typeof apiError>;
    };

export async function requireProvider(
  request: NextRequest
): Promise<ProviderAuthResult> {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return {
        success: false,
        response: apiError(
          "Morate biti prijavljeni.",
          401
        ),
      };
    }

    if (
      user.role !== "SAMOSTALAC" &&
      user.role !== "USLUZNO PREDUZECE"
    ) {
      return {
        success: false,
        response: apiError(
          "Nemate dozvolu za ovu akciju.",
          403
        ),
      };
    }

    const [profile] = await db
      .select({
        id: profilProvajdera.id,
        provajderTip: profilProvajdera.provajderTip,
      })
      .from(profilProvajdera)
      .where(
        eq(profilProvajdera.korisnikId, user.id)
      )
      .limit(1);

    if (!profile) {
      return {
        success: false,
        response: apiError(
          "Profil pružaoca usluga nije pronađen.",
          404
        ),
      };
    }

    if (profile.provajderTip !== user.role) {
      return {
        success: false,
        response: apiError(
          "Tip profila ne odgovara ulozi korisnika.",
          403
        ),
      };
    }

    return {
      success: true,
      providerProfileId: profile.id,
      role: user.role,
    };
  } catch (error) {
    unstable_rethrow(error);
    return {
      success: false,
      response: handleApiError(error),
    };
  }
}