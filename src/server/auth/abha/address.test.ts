import { beforeEach, describe, expect, it, vi } from "vitest";
import { AbhaAddressCreate } from "@/contracts/auth";
import type { SessionUser } from "@/contracts/shared";

vi.mock("@/server/db", () => ({
  db: { abhaProfile: { findUnique: vi.fn(), update: vi.fn() } },
}));

vi.mock("@/server/auth/authorize", () => ({ authorize: vi.fn() }));

import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";
import { getMyAbha, setMyAbhaAddress } from "./address";

const asha: SessionUser = {
  id: "user-asha",
  role: "PATIENT",
  name: "Asha Verma",
  verified: true,
  institutionIds: [],
  patientId: "user-asha",
};

const profile = { abhaNumber: "91100000000001", abhaAddress: "asha.verma@abdm" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authorize).mockResolvedValue({ allowed: true, reason: "OWNER" });
  vi.mocked(db.abhaProfile.findUnique).mockResolvedValue(profile as never);
});

describe("getMyAbha", () => {
  it("checks authorize for the user's own profile and returns two fields only", async () => {
    expect(await getMyAbha(asha)).toEqual(profile);
    expect(authorize).toHaveBeenCalledWith(asha, "profile:manage:self", { kind: "patient", patientId: "user-asha" });
  });

  it("reads nothing when authorize refuses", async () => {
    vi.mocked(authorize).mockResolvedValue({ allowed: false, code: "FORBIDDEN", reason: "WRONG_ROLE" });
    await expect(getMyAbha(asha)).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.abhaProfile.findUnique).not.toHaveBeenCalled();
  });
});

describe("setMyAbhaAddress", () => {
  it("saves the new address on the user's own profile", async () => {
    const result = await setMyAbhaAddress(asha, "asha.health");
    expect(result.abhaAddress).toBe("asha.health@abdm");
    expect(db.abhaProfile.update).toHaveBeenCalledWith({
      where: { userId: "user-asha" },
      data: { abhaAddress: "asha.health@abdm" },
    });
  });

  it("writes nothing when authorize refuses", async () => {
    vi.mocked(authorize).mockResolvedValue({ allowed: false, code: "FORBIDDEN", reason: "WRONG_ROLE" });
    await expect(setMyAbhaAddress(asha, "asha.health")).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.abhaProfile.update).not.toHaveBeenCalled();
  });

  it("says so when it is already their address", async () => {
    await expect(setMyAbhaAddress(asha, "asha.verma")).rejects.toMatchObject({ code: "CONFLICT" });
    expect(db.abhaProfile.update).not.toHaveBeenCalled();
  });

  it("an address someone else has -> CONFLICT", async () => {
    vi.mocked(db.abhaProfile.update).mockRejectedValueOnce({ code: "P2002" });
    await expect(setMyAbhaAddress(asha, "rohan.mehta")).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("any other database error is not hidden", async () => {
    vi.mocked(db.abhaProfile.update).mockRejectedValueOnce(new Error("database down"));
    await expect(setMyAbhaAddress(asha, "asha.health")).rejects.toThrow("database down");
  });
});

describe("AbhaAddressCreate", () => {
  function accepts(name: string) {
    return AbhaAddressCreate.safeParse({ name: name }).success;
  }

  it("accepts letters, numbers, dots and underscores, and makes them lowercase", () => {
    expect(AbhaAddressCreate.parse({ name: " Asha.Verma_90 " }).name).toBe("asha.verma_90");
  });

  it("refuses fewer than 8 or more than 18 characters", () => {
    expect(accepts("asha.ve")).toBe(false);
    expect(accepts("asha.ver")).toBe(true);
    expect(accepts("a".repeat(18))).toBe(true);
    expect(accepts("a".repeat(19))).toBe(false);
  });

  it("refuses a dot or underscore at the start, at the end, or doubled", () => {
    expect(accepts(".ashaverma")).toBe(false);
    expect(accepts("ashaverma_")).toBe(false);
    expect(accepts("asha..verma")).toBe(false);
  });

  it("refuses spaces, @ and other characters", () => {
    expect(accepts("asha verma")).toBe(false);
    expect(accepts("asha.verma@abdm")).toBe(false);
    expect(accepts("asha-verma")).toBe(false);
  });
});
