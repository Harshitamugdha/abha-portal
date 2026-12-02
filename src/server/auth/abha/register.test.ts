import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PatientRegisterRequest } from "@/contracts/auth";

vi.mock("@/server/auth/login-limit", () => ({
  takeLoginAttempt: vi.fn(),
  clearLoginAttempts: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  db: { abhaProfile: { findUnique: vi.fn() }, user: { create: vi.fn() } },
}));

import { db } from "@/server/db";
import { loginWithAbhaPassword } from "@/server/auth/login";
import { createPatientAccount, makeAbhaAddress } from "./register";

const form: PatientRegisterRequest = {
  fullName: "Nisha Das",
  dob: "1998-05-20",
  gender: "F",
  mobile: "9876543210",
  password: "longenough",
};

const profileRow = {
  user: {
    id: "user-nisha",
    role: "PATIENT",
    name: "Nisha Das",
    verified: true,
    passwordHash: bcrypt.hashSync("longenough", 4),
    memberships: [],
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(db.abhaProfile.findUnique).mockResolvedValue(null);
});

describe("makeAbhaAddress", () => {
  it("uses the name and 4 random digits", () => {
    expect(makeAbhaAddress("Nisha Das")).toMatch(/^nisha\.das\d{4}@abdm$/);
  });

  it("always follows the address rules, whatever the name is", () => {
    const names = ["Nisha Das", "Jo", "निशा दास", "  A.  B.  ", "O'Brien-Smith", "Venkatanarasimha Rajuvaripeta", "Abcdefghijklm Xyz"];
    for (const fullName of names) {
      const address = makeAbhaAddress(fullName);
      const name = address.replace("@abdm", "");
      expect(name.length, address).toBeGreaterThanOrEqual(8);
      expect(name.length, address).toBeLessThanOrEqual(18);
      expect(name, address).toMatch(/^[a-z0-9]+([._][a-z0-9]+)*$/);
    }
  });
});

describe("createPatientAccount", () => {
  it("creates a patient with a generated address and a 14-digit number", async () => {
    const result = await createPatientAccount(form);

    expect(result.abhaAddress).toMatch(/^nisha\.das\d{4}@abdm$/);
    expect(result.abhaNumber).toMatch(/^911000\d{8}$/);
    const data = vi.mocked(db.user.create).mock.calls[0][0].data;
    expect(data.role).toBe("PATIENT");
    expect(data.passwordHash).not.toBe("longenough");
    expect(data.abha?.create?.mobileLast4).toBe("3210");
    expect(data.abha?.create?.abhaAddress).toBe(result.abhaAddress);
  });

  it("saves the email when one is given", async () => {
    await createPatientAccount({ ...form, email: "nisha@example.com" });
    const data = vi.mocked(db.user.create).mock.calls[0][0].data;
    expect(data.abha?.create?.email).toBe("nisha@example.com");
  });

  it("tries again when the generated address is taken", async () => {
    vi.mocked(db.user.create).mockRejectedValueOnce({ code: "P2002" });
    const result = await createPatientAccount(form);
    expect(result.abhaAddress).toContain("@abdm");
    expect(db.user.create).toHaveBeenCalledTimes(2);
  });

  it("gives up with CONFLICT after 5 tries", async () => {
    vi.mocked(db.user.create).mockRejectedValue({ code: "P2002" });
    await expect(createPatientAccount(form)).rejects.toMatchObject({ code: "CONFLICT" });
    expect(db.user.create).toHaveBeenCalledTimes(5);
  });

  it("any other database error is not hidden", async () => {
    vi.mocked(db.user.create).mockReset();
    vi.mocked(db.user.create).mockRejectedValueOnce(new Error("database down"));
    await expect(createPatientAccount(form)).rejects.toThrow("database down");
  });
});

describe("PatientRegisterRequest", () => {
  it("refuses a future date of birth, a short mobile and a short password", () => {
    expect(PatientRegisterRequest.safeParse(form).success).toBe(true);
    expect(PatientRegisterRequest.safeParse({ ...form, dob: "2999-01-01" }).success).toBe(false);
    expect(PatientRegisterRequest.safeParse({ ...form, dob: "2000-02-31" }).success).toBe(false);
    expect(PatientRegisterRequest.safeParse({ ...form, mobile: "12345" }).success).toBe(false);
    expect(PatientRegisterRequest.safeParse({ ...form, password: "short" }).success).toBe(false);
  });

  it("ignores a role sent by the browser", () => {
    const parsed = PatientRegisterRequest.parse({ ...form, role: "ADMIN" });
    expect(parsed).not.toHaveProperty("role");
  });
});

describe("loginWithAbhaPassword", () => {
  it("logs the patient in with their address and password", async () => {
    vi.mocked(db.abhaProfile.findUnique).mockResolvedValue(profileRow as never);
    const user = await loginWithAbhaPassword("Nisha.Das@abdm", "longenough");
    expect(user.patientId).toBe("user-nisha");
  });

  it("unknown address, wrong password and no password give the same error", async () => {
    const unknown = await loginWithAbhaPassword("nobody.here@abdm", "longenough").catch((error) => error);

    vi.mocked(db.abhaProfile.findUnique).mockResolvedValue(profileRow as never);
    const wrong = await loginWithAbhaPassword("nisha.das@abdm", "wrong-password").catch((error) => error);

    const otpPatient = { user: { ...profileRow.user, passwordHash: null } };
    vi.mocked(db.abhaProfile.findUnique).mockResolvedValue(otpPatient as never);
    const noPassword = await loginWithAbhaPassword("asha.verma@abdm", "longenough").catch((error) => error);

    expect(unknown.code).toBe("UNAUTHENTICATED");
    expect(wrong.message).toBe(unknown.message);
    expect(noPassword.message).toBe(unknown.message);
  });

  it("works with the ABHA number too", async () => {
    vi.mocked(db.abhaProfile.findUnique).mockResolvedValue(profileRow as never);
    const user = await loginWithAbhaPassword("91-1000-1234-5678", "longenough");
    expect(user.patientId).toBe("user-nisha");
    expect(vi.mocked(db.abhaProfile.findUnique).mock.calls[0][0].where).toEqual({ abhaNumber: "91100012345678" });
  });

  it("refuses something that is neither a number nor an address", async () => {
    await expect(loginWithAbhaPassword("nisha", "longenough")).rejects.toMatchObject({
      code: "VALIDATION_FAILED",
    });
  });
});
