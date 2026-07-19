# SimpleInvoice

A simple invoicing app built with **React Native CLI** for the 101 Digital Mobile Engineering assessment. Works on both **iOS** and **Android**.

## Features

- **Login** — OAuth2 password grant against the WSO2 identity server, with client-side validation. On success the app fetches the user profile and resolves the organisation token (`memberships[0].token`).
- **Invoice list (home screen)** — the default landing screen after login, with:
  - **Search** by keyword / invoice number (debounced, server-side)
  - **Filtering** by status (All / Paid / Due / Overdue)
  - **Sorting** by created date (newest / oldest toggle)
  - **Pagination** — infinite scroll driven by the API's `pageNum`/`pageSize`, plus pull-to-refresh
- **Create invoice** — single-line-item invoice form with full field validation (dates, email, mobile, currency code, positive quantity/rate, due date ≥ invoice date). Shows a success confirmation and refreshes the list.
- **Invoice detail** (value-add) — read-only view of a selected invoice.
- **Session persistence & logout** — the session survives app restarts; an expired session automatically returns the user to the login screen.

## Getting started

### Prerequisites

- Node ≥ 20, CocoaPods, Xcode / Android Studio (standard [RN environment setup](https://reactnative.dev/docs/environment-setup))

### Setup

```bash
npm install

# Configure secrets (required — the app does not ship credentials)
cp .env.example .env
# then fill in CLIENT_ID / CLIENT_SECRET with the values provided separately

# iOS only
cd ios && pod install && cd ..
```

### Run

```bash
npm start          # Metro
npm run ios        # iOS simulator
npm run android    # Android emulator
```

Log in with the sandbox username/password provided in the assessment document.

### Test / lint / typecheck

```bash
npm test
npx eslint . --ext .js,.jsx,.ts,.tsx
npx tsc --noEmit
```

## Architecture

```
src/
├── components/     # Reusable UI (BaseButton, BaseTextInput, InvoiceCard, FilterBar, …)
├── configs/        # Runtime config loaded from .env (react-native-config)
├── constants/      # API paths, colors
├── helpers/        # axios clients + interceptors, secure storage, formatting,
│                   # yup validation schemas, form→API payload mapper
├── hooks/          # useInvoices (React Query infinite query), useDebounce
├── navigation/     # Auth-state driven root navigator (Auth stack ⇄ Main stack)
├── screens/        # Login, InvoiceList (home), CreateInvoice, InvoiceDetail
├── services/       # authService, invoiceService (thin API layer)
├── store/          # AuthContext — session state, login/logout, bootstrap
└── types/          # Shared TypeScript models
```

**Data flow**: Screens → hooks (React Query) → services → axios clients. Auth state lives in `AuthContext`; tokens are mirrored into the axios layer so interceptors can attach headers without React re-renders.

### Key design decisions

| Decision | Rationale |
|---|---|
| **React Query** for server state | Declarative caching, infinite pagination, pull-to-refresh and automatic list invalidation after creating an invoice — far less code than hand-rolled reducers. |
| **`react-native-keychain`** for tokens | Access/refresh/org tokens are stored in the iOS Keychain / Android Keystore (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), never in plain AsyncStorage. |
| **`react-native-config` + `.env`** | Client id/secret and base URLs are kept out of source control (`.env` is gitignored; `.env.example` documents the shape). |
| **Axios interceptors with single-flight refresh** | Every business request gets `Authorization` + `org-token` automatically; a 401 triggers one shared refresh-token exchange, retries the request, and logs out if refresh fails. |
| **Server-side search/filter/sort/pagination** | The invoice API already supports `keyword`, `status`, `ordering`, `pageNum`/`pageSize` — the client stays stateless and correct across pages. |
| **Formik + Yup** | Declarative per-field validation with touched-state error display on both forms. |
| **Path alias `@app/*`** | Consistent, refactor-friendly imports (babel + tsconfig + jest all aligned). |

### Assumptions

- The invoice API's response envelope is `{ data: [...], paging: { totalRecords, … } }`; parsing is defensive and tolerates missing fields.
- Invoice status arrives as an array of `{ key, value }` flags; the first active flag is displayed (fallback: `Pending`).
- Bank account details are not part of the form scope, so the sandbox sample bank account from the API spec is submitted as a fixed value (`src/helpers/invoiceMapper.ts`).
- Invoice/due dates are picked via the native date picker (`@react-native-community/datetimepicker` — bottom-sheet spinner on iOS, native dialog on Android); the form value stays a strict `YYYY-MM-DD` string validated by yup.

## Security considerations

- Tokens stored in secure hardware-backed storage (Keychain/Keystore), not AsyncStorage.
- No secrets committed to the repository; configuration is injected via `.env`.
- Token exchange and refresh happen over HTTPS with form-encoded bodies per spec.
- All user inputs validated client-side before submission.
- Automatic logout when the session can no longer be refreshed.

## Testing

34 unit tests across 5 suites (Jest + React Native Testing Library):

- `helpers/format` — date/currency formatting, status normalisation, total computation
- `helpers/validation` — login & create-invoice schemas, including edge cases
- `helpers/invoiceMapper` — form → API payload mapping
- `services/invoiceService` — request params, envelope unwrapping, headers
- `components/InvoiceCard` — rendering and press behaviour
