import { z } from "zod";
import { SessionUser, type Role } from "./shared";

export const HOME_FOR_ROLE: Record<Role, string> = {
  PATIENT: "/patient",
  DOCTOR: "/doctor",
  PHARMACY: "/pharmacy",
  LAB: "/lab",
  ADMIN: "/admin",
};

export const AbhaOtpRequest = z.object({
  abha: z.string().trim().min(1).max(80),
});
export type AbhaOtpRequest = z.infer<typeof AbhaOtpRequest>;

export const AbhaOtpResponse = z.object({
  txnId: z.string().min(1),
  maskedMobile: z.string(),
  devOtp: z.string().optional(),
});
export type AbhaOtpResponse = z.infer<typeof AbhaOtpResponse>;

export const AbhaVerifyRequest = z.object({
  txnId: z.string().min(1),
  otp: z.string().regex(/^\d{6}$/, "OTP is 6 digits"),
});
export type AbhaVerifyRequest = z.infer<typeof AbhaVerifyRequest>;

export const AbhaProfileDTO = z.object({
  abhaNumber: z.string().regex(/^\d{14}$/),
  abhaAddress: z.string(),
  name: z.string(),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gender: z.string(),
});
export type AbhaProfileDTO = z.infer<typeof AbhaProfileDTO>;

export const AbhaAddressCreate = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .min(8, "Use at least 8 characters")
    .max(18, "Use at most 18 characters")
    .regex(/^[a-z0-9]+([._][a-z0-9]+)*$/, "Use letters, numbers, dots and underscores"),
});
export type AbhaAddressCreate = z.infer<typeof AbhaAddressCreate>;

export const MyAbhaDTO = z.object({
  abhaNumber: z.string().regex(/^\d{14}$/),
  abhaAddress: z.string(),
});
export type MyAbhaDTO = z.infer<typeof MyAbhaDTO>;

export const Gender = z.enum(["F", "M", "O"]);
export type Gender = z.infer<typeof Gender>;

function fitsInBcrypt(password: string) {
  const bytes = new TextEncoder().encode(password);
  return bytes.length <= 72;
}

const NewPassword = z
  .string()
  .min(8, "Use at least 8 characters")
  .refine(fitsInBcrypt, "Use at most 72 characters");

function isPastDate(value: string) {
  return new Date(value) < new Date();
}

function isAfter1900(value: string) {
  return new Date(value) >= new Date("1900-01-01");
}

export const PatientRegisterRequest = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  dob: z.iso.date("Enter your date of birth").refine(isPastDate, "Date of birth must be in the past").refine(isAfter1900, "Check the year of birth"),
  gender: Gender,
  mobile: z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
  email: z.email("Enter a valid email address").max(200).optional(),
  password: NewPassword,
});
export type PatientRegisterRequest = z.infer<typeof PatientRegisterRequest>;

export const AbhaPasswordLoginRequest = z.object({
  abha: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(72),
});
export type AbhaPasswordLoginRequest = z.infer<typeof AbhaPasswordLoginRequest>;

export const StaffLoginRequest = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});
export type StaffLoginRequest = z.infer<typeof StaffLoginRequest>;

export const StaffLoginResponse = z.object({
  user: SessionUser,
  redirectTo: z.string(),
});
export type StaffLoginResponse = z.infer<typeof StaffLoginResponse>;

export const RegistrableRole = z.enum(["DOCTOR", "PHARMACY", "LAB"]);
export type RegistrableRole = z.infer<typeof RegistrableRole>;

function doctorHasHprId(data: { role: RegistrableRole; hprId?: string }) {
  if (data.role === "DOCTOR" && !data.hprId) {
    return false;
  }
  return true;
}

export const StaffRegisterRequest = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email().max(200),
    password: NewPassword,
    role: RegistrableRole,
    institutionId: z.string().min(1),
    hprId: z.string().trim().max(40).optional(),
  })
  .refine(doctorHasHprId, { message: "Doctors must enter their HPR id", path: ["hprId"] });
export type StaffRegisterRequest = z.infer<typeof StaffRegisterRequest>;
