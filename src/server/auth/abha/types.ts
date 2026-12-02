import "server-only";
import type { AbhaOtpResponse, AbhaProfileDTO } from "@/contracts/auth";

export interface AbhaProvider {
  requestOtp(abha: string): Promise<AbhaOtpResponse>;
  verifyOtp(txnId: string, otp: string): Promise<{ abhaNumber: string }>;
  getProfile(abhaNumber: string): Promise<AbhaProfileDTO>;
}

export type OtpTxn = {
  id: string;
  rateKey: string;
  abhaNumber: string | null;
  otpHash: string;
  expiresAt: Date;
  wrongAttempts: number;
  usedAt: Date | null;
  createdAt: Date;
};

export interface OtpStore {
  createIfAllowed(txn: OtpTxn, since: Date, maxRequests: number): Promise<boolean>;
  find(id: string): Promise<OtpTxn | null>;
  takeAttempt(id: string, maxAttempts: number): Promise<boolean>;
  markUsed(id: string, at: Date): Promise<boolean>;
}

export interface OtpSender {
  isConfigured(): boolean;
  send(email: string, otp: string): Promise<void>;
}
