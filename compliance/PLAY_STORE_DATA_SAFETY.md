# Google Play Data Safety & App Content — Ready Template

**Current Status:** `OneSoftwareOffice` is currently a **Web SPA** (`isAndroidOrPlayStore = false`; no `android/`, `AndroidManifest.xml`, or Capacitor/React Native/Flutter wrapper exists yet). Use these verified answers **if you later package this app for Google Play** (e.g., via Capacitor/TWA).

## 1. Data Safety Form (Based on Current Codebase)
- **Does your app collect or share any of the required user data types?**
  - **No** data is collected by the developer (no backend server, no analytics, no ads, no accounts).
  - **Conditional note:** If users enable **Live Gemini API Mode** with their own key, prompts are transmitted directly from the device to **Google Gemini API** over HTTPS. If you wrap the app for Play Store with a developer-managed AI proxy, update Data Safety to declare **App interactions / User-entered prompts (Processed transiently for App functionality)** and encrypted-in-transit.
- **Is data encrypted in transit?** Yes (HTTPS for Gemini API and optional Google Fonts).
- **Do you provide a way for users to request data deletion?** Currently all data lives in browser/device storage and is cleared immediately by clearing app data / Settings → Clear History. If accounts/backend are added later, publish a working `/delete-account` URL.

## 2. App Content URLs (Replace Base URL Once Hosted on HTTPS)
- **Privacy Policy URL:** `<VITE_PUBLIC_BASE_URL>/privacy-policy`
- **Terms of Service URL:** `<VITE_PUBLIC_BASE_URL>/terms`
- **Grievance Redressal URL:** `<VITE_PUBLIC_BASE_URL>/grievance`
- **Account Deletion URL:** Not applicable yet (no accounts). Required immediately if authentication is added.

## 3. Target Audience, Ads & Permissions
- **Ads:** No (`hasAnalyticsOrAds = false`).
- **In-App Purchases / Subscriptions:** No (`hasPaymentsOrSubscriptions = false`).
- **AI-Generated Content Disclosure:** Yes (`hasAiFeatures = true`) — prominent first-run AI disclosure and `AI-Generated` badges are implemented. Add Play Console's generative AI disclosure if required at submission time.
- **Runtime Permissions (if wrapped for Android):**
  - `INTERNET` — required for Live Gemini API mode & optional fonts.
  - `RECORD_AUDIO` — **only** if Web Speech API voice commands are enabled inside the Android wrapper. Add a Prominent Disclosure dialog before requesting `RECORD_AUDIO` at runtime.
