# ABHA Health-Record Portal

A unified health-record portal where patients sign in with their **ABHA** identity, and a doctor
can see a patient's records from every participating hospital and lab, **only while the patient
has granted consent**. Pharmacies, laboratories and administrators each get exactly the access
their job needs, and every access decision is logged.

Built in **Next.js** for **INT257 (Modern Web Application Development)**, problem statement G4.

> **ABHA sign-in is simulated.** Real ABDM sandbox access requires an approved application. The
> portal talks to a mock provider through the same interface a real integration would use
> (decision D1). All patients, ABHA numbers and medical records are fictional.

---

## What it does

| Role | Can | Cannot |
|---|---|---|
| **Patient** | Create an ABHA address and sign up; sign in with ABHA number/address + password or OTP; see every record from every institution in one timeline (filter by type, institution and IST date); upload and delete their own documents; approve, narrow, deny or revoke a doctor's consent request; see who viewed their records and when, including refused attempts | Edit clinical records |
| **Doctor** | Find a patient by ABHA; request scoped, time-bound consent; while it's active, read records grouped by institution (paged, filterable); write visits, prescriptions and lab orders; always see the records they wrote themselves ("Records you wrote") | See any record without consent, or outside the consented scopes |
| **Pharmacy** | Look up one prescription by its share code; mark it dispensed (once, before it expires) | See any other record or search patients |
| **Laboratory** | See lab orders addressed to it; upload results; open the files it uploaded | Read patient history |
| **Admin** | Verify staff, manage institutions, read the full audit log | Read clinical data |

The whole portal is available in English and Hindi.

## How access works
```
request ─▶ proxy.ts (logged in? right area?) ─▶ authorize(user, action, resource) ─▶ data
                                                     │
                                                     └─▶ audit log (allowed AND denied)
```
`authorize()` is the single security boundary. A doctor's read is allowed only if they authored
the record, or a consent grant for that patient is `GRANTED`, inside `validFrom … validTo`, and
covers the record's type. Expiry is checked at read time, so a lapsed consent stops working the
second it lapses. The rules are in [`src/server/auth/authorize.ts`](src/server/auth/authorize.ts).

## Security protections
| Protection | Detail |
|---|---|
| One consent at a time | Parallel requests from one doctor create only one; a revoke ends every active consent that doctor has for the patient |
| Honest access log | Every check is logged once; a refused second dispense or upload is never logged as done |
| Guessing limits | 5 wrong passwords per account in 10 minutes; 3 OTP requests and 3 OTP guesses, even when sent in parallel; 10 sign-ups per IP in 10 minutes |
| Share code required | A pharmacy can dispense only with the prescription's share code |
| Safe input | Ids, dates and text are checked with Zod; bad URLs show "not found" instead of an error; files are checked by their bytes (PDF, PNG, JPEG, 5 MB) |
| No caching of patient data | API and file responses send `Cache-Control: no-store` and `X-Content-Type-Options: nosniff` |

## Stack
| | |
|---|---|
| App | One **Next.js 16** app (App Router): Server Components, Server Actions, Route Handlers, `proxy.ts`, parallel + intercepting routes, ISR |
| UI | React 19 (via Next.js), Tailwind, React Query for the doctor's live viewer |
| Data | Prisma 7 + PostgreSQL |
| Auth | Mock ABHA OTP, `jose` JWT in an httpOnly cookie, `bcryptjs` for staff passwords |
| Validation | Zod schemas in `src/contracts/`, shared by server and client |
| Tests | Vitest: the full `authorize()` policy matrix, consent engine, login and OTP limits, contract schemas (`npm run check` runs typecheck, lint and tests) |

## Run it
See [`QUICKSTART.md`](QUICKSTART.md). Short version:
```bash
npm install
cp .env.example .env          # set DATABASE_URL + JWT_SECRET
npm run db:reset              # migrate + seed the demo personas
npm run dev                   # http://localhost:3000
```
Sign in as patient **Asha**: ABHA `91-1000-0000-0001`, OTP `123456`.
Staff sign in at `/staff/login` with password `Demo@1234`: `kavya@citygen.test` (doctor),
`counter@greencross.test` (pharmacy), `desk@precision.test` (lab), `admin@portal.test` (admin).

Already have a database? After pulling new code, run `npx prisma migrate deploy` and
`npx prisma generate`, then restart `npm run dev`.

## Documentation
- [`QUICKSTART.md`](QUICKSTART.md): set up and run the portal
- [`CONTRIBUTING.md`](CONTRIBUTING.md): how the team works
- [`CHANGELOG.md`](CHANGELOG.md): what changed and when
- `README.md` in [`src/app/`](src/app/README.md), [`src/server/`](src/server/README.md) and
  [`src/contracts/`](src/contracts/README.md): the rules for each folder. The data shapes live in
  `src/contracts/` (Zod).

## Team
| | Area |
|---|---|
| Harshita | Identity, access control, consent, audit |
| Vivek | Health records, patient portal, lab |
| Ravuri | Pharmacy, admin, deployment, CI |
| Madhav | Doctor portal
