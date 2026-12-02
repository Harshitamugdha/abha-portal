import { describe, expect, it } from "vitest";
import { AbhaOtpRequest, AbhaVerifyRequest, StaffLoginRequest, PatientRegisterRequest, StaffRegisterRequest } from "./auth";

describe("AbhaOtpRequest", () => {
  it("accepts anything typed into the ABHA box", () => {
    expect(AbhaOtpRequest.safeParse({ abha: "91-1000-0000-0001" }).success).toBe(true);
  });

  it("rejects an empty box", () => {
    expect(AbhaOtpRequest.safeParse({ abha: "   " }).success).toBe(false);
  });
});

describe("AbhaVerifyRequest", () => {
  it("accepts a 6-digit OTP", () => {
    expect(AbhaVerifyRequest.safeParse({ txnId: "abc", otp: "123456" }).success).toBe(true);
  });

  it("rejects an OTP that isn't 6 digits", () => {
    expect(AbhaVerifyRequest.safeParse({ txnId: "abc", otp: "12345a" }).success).toBe(false);
  });
});

describe("StaffRegisterRequest", () => {
  const doctor = {
    name: "Dr Test",
    email: "test@citygen.test",
    password: "Demo@1234",
    role: "DOCTOR",
    institutionId: "inst-citygen",
    hprId: "HPR-TEST-1",
  };

  it("accepts a doctor with an HPR id", () => {
    expect(StaffRegisterRequest.safeParse(doctor).success).toBe(true);
  });

  it("rejects a doctor without an HPR id", () => {
    expect(StaffRegisterRequest.safeParse({ ...doctor, hprId: undefined }).success).toBe(false);
  });

  it("accepts lab staff without an HPR id", () => {
    const lab = { ...doctor, role: "LAB", institutionId: "inst-precision", hprId: undefined };
    expect(StaffRegisterRequest.safeParse(lab).success).toBe(true);
  });

  it("rejects ADMIN as a role", () => {
    expect(StaffRegisterRequest.safeParse({ ...doctor, role: "ADMIN" }).success).toBe(false);
  });

  it("rejects a short password", () => {
    expect(StaffRegisterRequest.safeParse({ ...doctor, password: "short" }).success).toBe(false);
  });
});

describe("StaffLoginRequest", () => {
  it("accepts an email and password", () => {
    expect(StaffLoginRequest.safeParse({ email: "kavya@citygen.test", password: "x" }).success).toBe(true);
  });

  it("rejects something that isn't an email", () => {
    expect(StaffLoginRequest.safeParse({ email: "kavya", password: "x" }).success).toBe(false);
  });
});

describe("new passwords fit in bcrypt's 72 bytes", () => {
  const staff = { name: "Dr New", email: "new@x.test", role: "LAB", institutionId: "inst-precision" };

  it("allows 72 letters and refuses 73", () => {
    expect(StaffRegisterRequest.safeParse({ ...staff, password: "a".repeat(72) }).success).toBe(true);
    expect(StaffRegisterRequest.safeParse({ ...staff, password: "a".repeat(73) }).success).toBe(false);
  });

  it("counts bytes, not letters: 25 Hindi letters are 75 bytes", () => {
    expect(StaffRegisterRequest.safeParse({ ...staff, password: "क".repeat(24) }).success).toBe(true);
    expect(StaffRegisterRequest.safeParse({ ...staff, password: "क".repeat(25) }).success).toBe(false);
  });
});

describe("date of birth", () => {
  const base = { fullName: "New Person", gender: "F", mobile: "9876543210", password: "Passw0rd!" };

  it("refuses a birth year before 1900", () => {
    expect(PatientRegisterRequest.safeParse({ ...base, dob: "1899-12-31" }).success).toBe(false);
    expect(PatientRegisterRequest.safeParse({ ...base, dob: "1900-01-01" }).success).toBe(true);
  });
});
