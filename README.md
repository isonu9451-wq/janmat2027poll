# Janmat (UP 2027 · Public Choice)

Mobile-first bilingual (English / हिन्दी) public opinion poll PWA for Uttar Pradesh 2027, built with React, TypeScript, Tailwind CSS, Express, and Cloud Firestore.

> **Disclaimer:** Janmat is an unofficial public opinion poll, not an election result or prediction. Main leaderboard totals include separately stored baseline sample votes; District Results reflect OTP-verified votes only.

---

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (Express API + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
3. Build and run in production:
   ```bash
   npm run build
   npm start
   ```
4. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/pollMath.test.ts src/utils/validation.test.ts
   ```

---

## 2. Environment Secrets (Server-Side Only)

Configure these variables in the **Secrets** panel (never expose them in `VITE_*` client variables):

| Variable | Purpose |
| :--- | :--- |
| `HASH_SALT` | Secret salt for SHA-256 hashing voter contacts so duplicate votes are blocked without storing raw numbers or emails. |
| `OTP_PROVIDER` | Set to `demo` for preview/development or `live` for production SMS/email delivery. |
| `OTP_API_KEY` | API key for your SMS or email OTP gateway (used only when `OTP_PROVIDER=live`). |
| `OTP_SENDER_ID` | Sender ID (SMS) or verified sender address (email) for your live OTP gateway. |

---

## 3. Connecting a Real OTP Provider

Open `src/server/otpProvider.ts` and locate `LiveOtpProvider.sendOtp(contact, channel, code)`:

1. Replace the commented gateway block with your SMS provider (e.g., MSG91, Twilio, Fast2SMS) for `channel === 'phone'` and your email provider (e.g., Resend, Postmark) for `channel === 'email'`.
2. Set `OTP_PROVIDER=live`, `OTP_API_KEY`, and `OTP_SENDER_ID` in the Secrets panel.
3. In preview/demo mode (`OTP_PROVIDER=demo` and `NODE_ENV !== 'production'`), the API uses a fixed test code (`123456`) and displays a demo hint in the OTP step.

---

## 4. Editing Candidates, Photos, Bios & Baseline Counts

- **Candidates, Photos, Parties, & Bilingual Profiles**: Edit `src/config/candidates.ts`. Place candidate portraits in `public/images/` (`akhilesh.jpg`, `yogi.jpg`, `mayawati.jpg`, `azad.jpg`, `aradhana.jpg`, `owaisi.jpg`) or update each candidate's `imageUrl` (and optional `photoCredit`) in `src/config/candidates.ts`. If an image is missing or fails to load, the UI falls back to candidate initials inside the party-colored ring.
- **Baseline & Sample District Seed Counts**: Edit `src/config/seed.ts` (`BASELINE_COUNTS` and `SAMPLE_DISTRICT_COUNTS`). Baseline counts are stored in Firestore's `/baseline` collection and are added only to the main leaderboard display—never to District Results.
- **Firestore Security Rules**: Defined in `firestore.rules` (audited with `@firebase/eslint-plugin-security-rules`). Review and harden rules in the Firebase Console before broad public sharing.
