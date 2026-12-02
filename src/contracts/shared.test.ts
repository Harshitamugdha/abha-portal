import { describe, expect, it } from "vitest";
import { ApiErrorBody, ERROR_STATUS, ErrorCode, Id, PageQuery, PastDateTime, SessionUser } from "./shared";

describe("SessionUser", () => {
  it("accepts a seeded doctor", () => {
    const kavya = {
      id: "user-kavya",
      role: "DOCTOR",
      name: "Dr Kavya Iyer",
      verified: true,
      institutionIds: ["inst-citygen"],
    };
    expect(SessionUser.safeParse(kavya).success).toBe(true);
  });

  it("rejects an unknown role", () => {
    const bad = { id: "user-x", role: "NURSE", name: "X", verified: true, institutionIds: [] };
    expect(SessionUser.safeParse(bad).success).toBe(false);
  });
});

describe("ApiErrorBody", () => {
  it("accepts the error shape from CONTRACTS §1", () => {
    const body = { error: { code: "CONSENT_REQUIRED", message: "Consent required", details: { patientId: "user-asha" } } };
    expect(ApiErrorBody.safeParse(body).success).toBe(true);
  });

  it("rejects a code that isn't in the list", () => {
    const body = { error: { code: "OOPS", message: "no" } };
    expect(ApiErrorBody.safeParse(body).success).toBe(false);
  });

  it("has an HTTP status for every error code", () => {
    for (const code of ErrorCode.options) {
      expect(ERROR_STATUS[code]).toBeGreaterThanOrEqual(400);
    }
  });
});

describe("PageQuery", () => {
  it("turns query-string text into numbers and fills defaults", () => {
    expect(PageQuery.parse({ page: "2" })).toEqual({ page: 2, pageSize: 20 });
  });

  it("refuses a page size over 50", () => {
    expect(PageQuery.safeParse({ pageSize: "500" }).success).toBe(false);
  });
});

describe("Id and PageQuery limits", () => {
  it("refuses a NUL byte or a very long id", () => {
    expect(Id.safeParse("rec-1").success).toBe(true);
    expect(Id.safeParse("rec\u0000").success).toBe(false);
    expect(Id.safeParse("a".repeat(201)).success).toBe(false);
  });

  it("refuses a page beyond 100000", () => {
    expect(PageQuery.safeParse({ page: 100000 }).success).toBe(true);
    expect(PageQuery.safeParse({ page: 100001 }).success).toBe(false);
  });
});

describe("PastDateTime", () => {
  it("allows today and the past, refuses next year", () => {
    expect(PastDateTime.safeParse(new Date().toISOString()).success).toBe(true);
    expect(PastDateTime.safeParse("2020-01-01T00:00:00.000Z").success).toBe(true);
    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    expect(PastDateTime.safeParse(nextYear).success).toBe(false);
  });
});
