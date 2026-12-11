# Animal Lovers Unite · Be'er Sheva

**A bilingual pet adoption and fostering platform for Be'er Sheva, Israel.**

Adopters and fosterers browse pets from local rescues and the municipal shelter, save the ones they love, contact the rescue directly, and keep a record of the animals they bring home. Rescues and veterinarians publish animals, post updates and receive enquiries. A resident AI cat named **Shadow** answers questions in English and Hebrew.

| | |
|---|---|
| **App name** | Animal Lovers Unite — Be'er Sheva (`אוהבי חיות מתאחדים · באר שבע`) |
| **Languages** | English, Hebrew (full RTL layout) |
| **Primary audience** | Adopters, fosterers (many BGU students), rescue workers, veterinarians |
| **Platform** | Base44 · TanStack Start (React 19) on Cloudflare Workers |
| **Backend** | Base44 entities + server functions (RPC) + Core AI integrations |
| **Payments** | Not used in this version |

---

## Table of contents

1. [Product overview](#1-product-overview)
2. [Feature guide by audience](#2-feature-guide-by-audience)
3. [Routes and navigation](#3-routes-and-navigation)
4. [Authentication, roles and access](#4-authentication-roles-and-access)
5. [Data model](#5-data-model)
6. [Server API reference](#6-server-api-reference)
7. [AI features](#7-ai-features)
8. [Bilingual content and translation](#8-bilingual-content-and-translation)
9. [Design system](#9-design-system)
10. [Project structure](#10-project-structure)
11. [Importing listings from a spreadsheet](#11-importing-listings-from-a-spreadsheet)
12. [Running, testing and publishing](#12-running-testing-and-publishing)
13. [Conventions and troubleshooting](#13-conventions-and-troubleshooting)
14. [Known limits and next steps](#14-known-limits-and-next-steps)

---

## 1. Product overview

Be'er Sheva adopters usually find animals through scattered Facebook groups and phone numbers. This app puts every local rescue in one place, shows the animals as a swipeable deck, and ends cleanly at the match: the adopter contacts the rescue by phone, WhatsApp or email, and the rescue handles the meeting and the paperwork.

**What the app does**

- **Discover** — a swipe deck of dogs and cats, filtered by species, breed, availability (adoption / fostering / both) and adopted status.
- **Pet profiles** — photos, breed, age, size, care needs, Negev-specific desert care notes, health and compatibility facts, updates from the rescue or foster home.
- **Direct contact** — call, WhatsApp (with a pre-filled message preview) or an in-app enquiry that emails the rescue.
- **Saved pets** — a persistent list per account, with alerts when a saved pet's status changes.
- **Adoption history** — a personal record of the animals the member brought home.
- **Fostering log** — milestones a fosterer records on a pet's page.
- **Rescue tools** — publish animals, post updates, register rescue details, receive enquiries.
- **New-pet alerts** — preferences for species, size and adoption/fostering intent, with "new" badges.
- **Shelters directory** — every organisation in Be'er Sheva with phone, WhatsApp, email, address and hours.
- **Shadow** — an in-app AI guide for adoption, fostering and this app, answering nine questions a visitor a day.

**What the app deliberately does not do**

- It does not process adoption paperwork, payments, home visits or medical records.
- It is not a veterinary service; Shadow redirects medical questions to a vet.
- It never invents a rescue's phone number, price or policy.

---

## 2. Feature guide by audience

### 2.1 Adopters and fosterers (public + signed-in)

| Feature | Where | Signed in? |
|---|---|---|
| Browse the swipe deck, filter by species/breed/availability | `/` | No |
| Open a pet's full profile | `/pets/:petId` | No |
| Call or WhatsApp the rescue | Pet profile | No |
| Save / pass pets, view saved list | `/`, `/saved` | Yes |
| Send an in-app enquiry to a rescue | Pet profile → *I'm interested* | Yes |
| Record an adoption in personal history | Pet profile → *I adopted this pet* | Yes |
| Record a fostering milestone | Pet profile → *Record a fostering milestone* | Yes |
| Set new-pet alerts and see matches | `/alerts` | Yes |
| Fostering log across all pets | `/fostering` | Yes |
| Edit profile and role | `/profile` | Yes |
| Ask Shadow | `/chat` | No |
| Read the BGU fostering guide | `/students` | No |
| Browse the shelters directory | `/shelters` | No |

### 2.2 Rescue workers and veterinarians

1. Sign up and choose the **rescue worker** or **veterinarian** role on `/profile`.
2. Register rescue details — business name, licence number, contact phone — before listing anything (`/profile`).
3. Publish animals on `/add-pet`, with bilingual name and description, photo, care needs and contact channels.
4. Post updates on any pet's page (rescue updates); fosterers post milestones.
5. Receive enquiries: in-app enquiries are always stored, and emailed to `rescue_email` when one is set.

### 2.3 App admin

- Can import listings in bulk from a spreadsheet (`/import-pets`).
- Can create, edit and delete any Pet or Shelter record (entity-level admin rule).
- Can moderate any pet update.
- Sees all enquiries and member records through the platform data views.

---

## 3. Routes and navigation

Routing is file-based (`src/routes/`). Public pages live under the pathless `_site` layout; signed-in pages under `_authed`, which carries the login gate. Both wrap content in the shared `AppLayout` (header, desktop nav, mobile bottom bar).

| URL | File | Purpose | SSR |
|---|---|---|---|
| `/` | `_site/index.jsx` | Discover deck, filters, onboarding, care resources | Yes |
| `/pets/:petId` | `_site/pets.$petId.jsx` | Pet profile, updates, contact, adoption, enquiry | Yes |
| `/saved` | `_site/saved.jsx` | Saved pets, status changes, quick adoption | Yes |
| `/shelters` | `_site/shelters.jsx` | Rescue directory | Yes |
| `/students` | `_site/students.jsx` | Fostering as a BGU student | Yes |
| `/chat` | `_site/chat.jsx` | Shadow chat | Yes |
| `/profile` | `_authed/profile.jsx` | Profile, role, rescue details, adoption history | No (session) |
| `/alerts` | `_authed/alerts.jsx` | Alert preferences and matching pets | No |
| `/fostering` | `_authed/fostering.jsx` | Milestone timeline | No |
| `/add-pet` | `_authed/add-pet.jsx` | Publish a rescue animal | No |
| `/import-pets` | `_authed/import-pets.jsx` | Bulk import (admin) | No |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa` | `login.jsx` … | Platform auth flows | No |

**Rules**

- A page that renders personal data is `ssr: false`, so no session-specific HTML is cached.
- `useNavigate()` / `<Link>` for in-app navigation; never `window.location` in render.
- Every route declares its own `head()` metadata (title + description).

---

## 4. Authentication, roles and access

**Platform-owned auth.** Base44 handles sign-up (email + 6-digit code), login, password reset, Google/Microsoft/Facebook/Apple, SSO and MFA. No password or session logic lives in this app.

**Session resolution.** `AuthProvider` (`src/lib/AuthContext.jsx`) resolves `base44.auth.me()` once per page load into `{ user, error }`. Components read `useAuth()`; the gate reads the same cached query.

- `user` — the signed-in member, or `null`.
- `isLoadingAuth` — session still resolving; gate user-specific UI on it.
- `navigateToLogin()` — sends the visitor to `/login` and back to the current page.
- `logout()` — clears the session and reloads.

**Gate.** `src/routes/_authed.jsx` runs `beforeLoad: requireSignedIn`. A signed-out visitor goes to `/login?returnTo=…`; a Base44 user who is not a member of this app sees the not-registered screen.

**Two role layers**

| Layer | Field | Values | Used for |
|---|---|---|---|
| Platform role | `User.role` | `admin`, `user` | Entity write rules, bulk import |
| Community role | `Profile.user_type` | `adopter`, `rescue_worker`, `veterinarian` | Which tools the UI shows (add pet, post updates) |

Only `admin` and `user` exist at the platform level. Rescue workers and veterinarians stay `user`; their community role drives the rescue features, and every write of that kind is re-verified on the server.

**Row-level security (entity access)**

| Entity | Read | Create | Update / Delete |
|---|---|---|---|
| `Pet`, `Shelter` | Everyone | Admin | Admin |
| `PetUpdate` | Everyone | Signed-in member | Author or admin |
| `Interest` | Author or admin | Author | Admin |
| `SavedPet`, `Profile`, `Adoption`, `AlertPreference` | Owner or admin | Owner | Owner or admin |

Pet writes that rescue workers need go through `createPet`, which checks the caller's profile and then writes with the service-role client — the entity itself stays admin-only.

---

## 5. Data model

Ten entities live in `base44/entities/`. Every record also carries `id`, `created_date`, `updated_date` and `created_by_id`.

### 5.1 Pet

The listing an adopter sees.

| Field | Type | Notes |
|---|---|---|
| `name_en`, `name_he` | string | Required |
| `species` | enum | `dog`, `cat` |
| `breed_en`, `breed_he` | string | |
| `age_years`, `age_months` | number | Rendered together ("2 yrs 3 mo") |
| `gender` | enum | `male`, `female` |
| `size` | enum | `small`, `medium`, `large` |
| `availability` | enum | `adoption`, `fostering`, `both` |
| `status` | enum | `available`, `in_foster`, `adopted` |
| `neighborhood_en/he` | string | Area of Be'er Sheva |
| `description_en/he` | string | |
| `care_needs_en/he` | string | |
| `desert_notes_en/he` | string | Negev heat and walking advice |
| `photo_url` | string | Required |
| `rescue_name_en/he` | string | |
| `rescue_type` | enum | `rescue`, `municipal` |
| `rescue_phone`, `rescue_whatsapp` | string | WhatsApp in international format, no `+` |
| `rescue_email` | string | Inbox for enquiries; empty = phone/WhatsApp only |
| `good_with_kids`, `vaccinated`, `neutered` | boolean | |
| `active` | boolean | Default `true`; only active pets are listed |

### 5.2 Shelter

A rescue, volunteer group or municipal pound.

`name_en`, `name_he`, `kind` (`municipal` / `rescue` / `volunteer`), `about_en/he`, `phone`, `clinic_phone`, `whatsapp`, `email`, `address_en/he`, `hours_en/he`, `adoption_en/he`, `website`, `facebook`, `instagram`, `sort_order`, `active`.

### 5.3 Profile

One per member. `full_name`, `email` (always taken from the account), `user_type`, `business_name`, `license_number`, `contact_phone`.

The last three are the **rescue details** a rescue worker or veterinarian must complete before publishing animals.

### 5.4 SavedPet

`pet_id` plus `status_at_save` (`available` / `in_foster` / `adopted`), so `/saved` can show what changed since the member saved it.

### 5.5 Interest

One enquiry about one animal: `pet_id`, pet and rescue names, `visitor_name`, `visitor_email`, `phone`, `message`.

Stored for every enquiry even when the rescue has no inbox — the app team keeps the lead.

### 5.6 Adoption

The member's own adoption history, copied from the listing so it survives the listing changing: `pet_id`, pet names, `photo_url`, `species`, breeds, rescue names, `adopted_date`, `notes`.

### 5.7 PetUpdate

A post on one pet's page. `pet_id`, `kind` (`update` / `milestone`), `title`, `body`, `photo_url`, `author_name`, `author_role` (`rescue` / `foster`), `pet_name`, `pet_photo_url`.

`kind: "milestone"` is what `/fostering` lists.

### 5.8 AlertPreference

One per member: `species` (`any` / `dog` / `cat`), `size` (`any` / `small` / `medium` / `large`), `availability` (`any` / `adoption` / `fostering`), `active`, `last_seen_at` (listings created after it are marked new).

### 5.9 ShadowQuota

One row per visitor per day: `key` (the member's id when signed in, otherwise the visitor's IP address), `day` (`YYYY-MM-DD` in `Asia/Jerusalem`) and `count`. Written only by the server with the service-role client, and locked to admin in RLS, so a visitor cannot reset their own count. It backs Shadow's nine-questions-a-day limit — see §7.1.

### 5.10 User

Built-in platform entity (`id`, `email`, `full_name`, `role`). Members join by invitation or sign-up; records cannot be inserted programmatically.

---

## 6. Server API reference

The app exposes **no public REST endpoints**. All server work goes through TanStack Start **server functions** (`createServerFn`) defined in `src/lib/server-fns.js`, called from loaders, `useServerFn` mutations and components.

### 6.1 How a caller invokes a server function

```js
import { useServerFn } from "@tanstack/react-start";
import { expressInterest } from "@/lib/server-fns";

const send = useServerFn(expressInterest);
await send({ data: { pet_id, phone, message } });
```

- Every function takes exactly **one object** under `data`.
- Inputs are validated with Zod; invalid input is rejected before the handler runs.
- The visitor's Base44 token travels automatically, so `context.getBase44()` acts as that visitor and entity rules apply.

### 6.2 Authorization levels

| Level | Meaning |
|---|---|
| **Public** | Anyone, including signed-out visitors |
| **Member** | `requireUser` middleware — anonymous callers get `401` |
| **Admin** | Member, then `context.user.role === "admin"` — otherwise `403` |
| **Member + role** | Member whose `Profile.user_type` is `rescue_worker` or `veterinarian` |

### 6.3 Public functions

| Function | Method | Input | Returns |
|---|---|---|---|
| `listPets` | GET | — | Array of active pets (up to 60, newest first) |
| `getPet` | GET | `{ id }` | The pet, or `null` if missing |
| `listShelters` | GET | — | Active shelters ordered by `sort_order` (up to 50) |
| `listPetUpdates` | GET | `{ pet_id }` | Up to 40 updates, newest first |
| `askShadow` | POST | `{ lang: "en" \| "he", messages: [{ role, content }] }` | `{ reply, limited, remaining }` — see §7.1 |

### 6.4 Member functions — adoptions

| Function | Method | Input | Returns |
|---|---|---|---|
| `listMyAdoptions` | GET | — | Caller's adoptions, newest `adopted_date` first |
| `recordAdoption` | POST | `{ pet_id, adopted_date, notes? }` | Created or updated Adoption record |
| `deleteAdoption` | POST | `{ id }` | `{ ok: true }` |

`recordAdoption` copies the listing into the record, so a later listing change cannot rewrite the member's history. Re-recording the same pet updates the existing entry.

### 6.5 Member functions — profile and rescue details

| Function | Method | Input | Returns |
|---|---|---|---|
| `getMyProfile` | GET | — | Caller's Profile, or `null` |
| `saveMyProfile` | POST | `{ full_name, user_type }` | Created or updated Profile |
| `saveBusinessDetails` | POST | `{ business_name, license_number, contact_phone }` | Updated Profile |

`saveMyProfile` always writes `email` from the account, never from the form.

### 6.6 Member functions — listings

| Function | Method | Auth | Input | Returns |
|---|---|---|---|---|
| `createPet` | POST | Member + rescue role + rescue details | `PetInput` | Created Pet |
| `importPets` | POST | Admin | `{ rows: PetInput[] }` (1–300) | `{ created }` |

`PetInput` (all strings trimmed):

```
name_en, name_he        required, 1–40 chars
species                 dog | cat
availability            adoption | fostering | both
photo_url               required
status                  available | in_foster | adopted   (optional)
breed_en/he             ≤ 60
gender                  male | female
size                    small | medium | large
age_years               0–30
age_months              0–11
neighborhood_en/he      ≤ 60
description_en/he       ≤ 1200
care_needs_en/he        ≤ 600
rescue_name_en/he       ≤ 80
rescue_type             rescue | municipal
rescue_phone            ≤ 30
rescue_whatsapp         ≤ 30
rescue_email            valid address, ≤ 120
good_with_kids, vaccinated, neutered   booleans
```

Rejections: `403` when the caller's community role is not a rescue role or the rescue details are incomplete; `403` for a non-admin import.

### 6.7 Member functions — enquiries

| Function | Method | Input | Returns |
|---|---|---|---|
| `expressInterest` | POST | `{ pet_id, phone?, message? }` | `{ sent, emailed?, to?, reason? }` |

Behaviour:

1. Loads the pet; `404` if it is no longer listed.
2. Always creates an `Interest` record with the caller's name, account email, optional phone and message.
3. If the listing has a `rescue_email`, sends a transactional email to the rescue and reports `emailed: true`.
4. A failed or blocked send returns `{ sent: false, reason }` and the UI points the visitor to WhatsApp or a call.

### 6.8 Member functions — pet updates

| Function | Method | Input | Returns |
|---|---|---|---|
| `postPetUpdate` | POST | `{ pet_id, kind, title?, body, photo_url?, notify_rescue? }` | `{ update, emailed }` |
| `deletePetUpdate` | POST | `{ id }` | `{ ok: true }` |
| `listMyMilestones` | GET | — | Caller's `kind: "milestone"` updates |

`kind: "update"` requires a rescue role (`403` otherwise). `kind: "milestone"` is accepted only from a member attached to that animal — an `Adoption` record for it or a `SavedPet` entry for it — checked on every call with no admin bypass (`403` otherwise); `getMilestoneEligibility` exposes the same check so the page offers the action only when it will succeed. `notify_rescue: true` emails the rescue when the listing has an inbox.

### 6.9 Member functions — alerts and saves

| Function | Method | Input | Returns |
|---|---|---|---|
| `getAlerts` | GET | — | `{ preference, matches, newCount }` |
| `saveAlertPreference` | POST | `{ species, size, availability, active }` | Created or updated preference |
| `markAlertsSeen` | POST | — | `{ ok: true }` |
| `listMySaves` | GET | — | Caller's SavedPet rows (up to 300) |
| `savePet` | POST | `{ pet_id, status_at_save? }` | Existing or created SavedPet |
| `unsavePet` | POST | `{ pet_id }` | `{ ok: true }` |

A pet listed for `both` matches an adopter's *adoption* wish and a fosterer's *fostering* wish. `markAlertsSeen` moves `last_seen_at` forward so only later listings carry the "new" badge.

### 6.10 Error conventions

| Status | Meaning | UI behaviour |
|---|---|---|
| `400` | Missing prerequisite (e.g. no profile yet) | Inline message |
| `401` | Not signed in | Sign-in prompt |
| `403` | Signed in but not allowed | Inline message naming the required role |
| `404` | Record missing or hidden | Not-found state |

---

## 7. AI features

All AI runs on the platform's Core integrations with the service-role client — no API keys are stored in this app.

### 7.1 Shadow (`askShadow`)

A calm, witty street cat who lives on the municipal shelter roof.

- **Persona and rules** — `SHADOW_SYSTEM` in `src/lib/server-fns.js`; greeting, suggestions and UI copy in `src/data/shadow.js` and `src/lib/i18n.jsx`.
- **Grounding** — the handler injects the 30 most recent active listings (name, species, availability, area, rescue, phone) so answers reference real animals and never invent one.
- **Shape** — the client sends the last ≤ 12 messages (≤ 900 chars each); the model returns plain text in the visitor's language.
- **Boundaries** — not a vet; unrelated questions are steered back to pets, adoption, fostering or the app.
- **Daily limit** — nine questions a visitor a day, one per life. The handler checks and increments the `ShadowQuota` row *before* any model call, so an exhausted visitor costs nothing and receives `{ limited: true, remaining: 0 }`; otherwise the reply carries `remaining`. The count is keyed to the member's id when signed in, so a shared campus or café network does not use up everyone's nine at once, and to the visitor's IP address otherwise. The chat shows the questions left and closes its input until the next day.

---

## 8. Bilingual content and translation

**Content is bilingual at the field level.** Records store `*_en` and `*_he` columns; the UI reads them through `tr(record, "name")`, which resolves `name_he` or `name_en` for the active language and falls back to English.

**Interface strings live in one dictionary.** `src/lib/i18n.jsx` holds `en` and `he` maps plus the provider.

```js
const { lang, setLang, t, tr, isRtl } = useLanguage();

t("interest.cta")                       // "I'm interested" / "אני מתעניין/ת"
t("deck.progress", { n: 2, total: 9 })  // replaces {n} and {total}
tr(pet, "rescue_name")                  // pet.rescue_name_he or _en
```

| Key prefix | Area |
|---|---|
| `nav.*`, `brand`, `city`, `tagline` | Chrome and branding |
| `deck.*`, `filter.*`, `badge.*`, `status.*` | Discover |
| `pet.*`, `contact.*`, `interest.*`, `adopt.*`, `updates.*` | Pet profile |
| `saved.*`, `alerts.*`, `fostering.*`, `history.*` | Member pages |
| `profile.*`, `role.*`, `biz.*`, `addpet.*`, `import.*` | Account and rescue tools |
| `students.*`, `shelters.*`, `chat.*`, `chat.limit.*`, `resources.*`, `onb.*` | Feature pages |

**RTL.** When Hebrew is active, `<html>` gets `dir="rtl"` and `lang="he"`. Layouts use logical utilities (`text-start`, `ms-*`, `me-*`) so nothing needs mirroring by hand.

**Browser storage keys**

| Key | Holds |
|---|---|
| `alu.lang` | `en` / `he` |
| `alu.theme` | `light` / `dark` |
| `alu.experience` | `new` / `some` / `pro` (care-guide level) |

All three are read in effects after mount, never during render, so server and client markup match.

---

## 9. Design system

### 9.1 Feel

Warm earth tones (sand, terracotta, muted olive), generous whitespace, soft rounded surfaces and compact controls — a friendly consumer app, not an admin console. Mobile-first: the contact actions stick to the bottom of the screen on phones.

### 9.2 Colour tokens

Values live in `src/index.css` as HSL channels; `tailwind.config.js` maps them to Tailwind classes (`bg-primary`, `text-muted-foreground`, `border-border`, …). Never hardcode a colour in JSX.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--background` | `36 46% 96%` | `26 12% 10%` | Page canvas (warm sand) |
| `--foreground` | `26 14% 16%` | `36 40% 94%` | Body text |
| `--card` | `40 60% 99%` | `26 12% 14%` | Cards, sheets |
| `--primary` | `15 55% 49%` | `15 60% 56%` | Terracotta: CTAs, active nav, focus |
| `--secondary` | `35 40% 90%` | `26 10% 20%` | Chips, quiet surfaces |
| `--muted-foreground` | `28 10% 42%` | `34 12% 68%` | Secondary text |
| `--accent` | `99 14% 44%` | `99 14% 50%` | Muted olive: success, rescue role |
| `--destructive` | `0 62% 50%` | `0 62% 50%` | Destructive actions |
| `--border`, `--input` | `33 30% 85%` | `26 10% 24%` | Hairlines, fields |
| `--radius` | `1rem` | `1rem` | Base corner radius |

Chart tokens `--chart-1…5` cover status and role badges (terracotta, olive, amber, slate, violet).

### 9.3 Typography

| Role | Family | Usage |
|---|---|---|
| `font-heading` | Plus Jakarta Sans | h1–h3, card titles, buttons |
| `font-body` | Inter | Paragraphs, labels, inputs |
| `font-display` | Plus Jakarta Sans | Large marketing statements |

Headings carry `letter-spacing: -0.02em` (set once in `index.css`). Body copy is 14–16px with relaxed leading; small meta text uses `text-xs`/`text-[11px]` in `text-muted-foreground`.

### 9.4 Layout and spacing

- Page content sits in a `max-w-3xl` column with `px-4 sm:px-6`; the header inner row is `max-w-5xl`. Section rhythm is `space-y-8` to `space-y-12`.
- Header: sticky, translucent with backdrop blur, `h-14` on mobile / `h-16` from `sm`; it carries the paw-print mark, brand name and city.
- Desktop navigation in the header; on mobile a compact bottom bar with Discover, Saved, Shelters, Shadow and Profile.
- Cards use `rounded-3xl` with `border-border`; pills and buttons use `rounded-full`.
- Pet photos sit in a fixed aspect box; content images render through `@/components/ui/image` for responsive sizing.

### 9.5 Components

| Component | Responsibility |
|---|---|
| `AppLayout` | Header, nav, theme toggle, language switch, mobile bar, onboarding |
| `DiscoverDeck` + `SwipeCard` | Filter chips, swipe deck, like/pass, empty state |
| `PetCard`, `PetStatusBadge` | Listing summary and status pill |
| `pets/PetContactActions` | Call, WhatsApp with message preview, sticky mobile bar |
| `pets/PetInterest` | Enquiry dialog, sign-in step, success states |
| `pets/PetUpdates`, `pets/UpdateDialog`, `pets/FosterMilestone` | Update feed and posting |
| `pets/MarkAdoption` | Adoption recorder (compact and full) |
| `pets/PetForm`, `FormSection`, `BilingualInput`, `PhotoField`, `OptionRow` | Publishing an animal |
| `profile/*` | Profile card and form, role picker, rescue details, adoption history, quick links |
| `alerts/*`, `fostering/MilestoneTimeline`, `saved/StatusChanges` | Member tools |
| `students/*`, `shelters/ShelterCard`, `CareResources`, `CommitmentCard` | Content pages |
| `ChatBubble` | Shadow message rendering |
| `ui/*` | shadcn primitives (button, dialog, input, select, switch, …) |

### 9.6 Motion and feedback

- `framer-motion` drives card swipe and exit transitions; the deck settles to the next card.
- Toasts (`sonner`) confirm saves, adoptions, posts and preference changes.
- Loading states are explicit: spinners on AI calls and uploads, disabled submits while in flight.
- Empty states always offer a next action (browse, reset deck, open alerts).

### 9.7 Theming, RTL and accessibility

- Light and dark are both fully defined; the choice persists in `alu.theme` and is applied before first paint to avoid a flash.
- Every interactive element has a visible label or `aria-label`; dialogs use Radix focus management.
- Contrast targets WCAG AA: `foreground` on `background`, `primary-foreground` on `primary`.
- Icons come from `lucide-react` only.

---

## 10. Project structure

```
src/
├── routes/
│   ├── __root.jsx              document, providers, global metadata
│   ├── _site.jsx               public layout (AppLayout + Outlet)
│   ├── _site/                  discover, pets/:petId, saved, shelters, students, chat
│   ├── _authed.jsx             login gate + AppLayout
│   ├── _authed/                profile, alerts, fostering, add-pet, import-pets
│   └── login|register|forgot-password|reset-password|mfa
├── components/                 feature components (see §9.5)
│   └── ui/                     shadcn primitives
├── lib/
│   ├── server-fns.js           every server function (the API)
│   ├── auth-middleware.js      requireUser, requireUserRoute, Base44 clients
│   ├── AuthContext.jsx         session state, login/logout helpers
│   ├── i18n.jsx                en/he dictionary + provider
│   ├── experience.jsx          care-guide level
│   ├── theme.jsx               light/dark
│   ├── petCsv.js               CSV template, parser, row mapping
│   └── format.js               date/number helpers
├── data/                       care resources, roles, Shadow copy
└── index.css                   design tokens

base44/entities/                Pet, Shelter, Profile, SavedPet, Interest,
                                Adoption, PetUpdate, AlertPreference, ShadowQuota, User
```

Server-only code never enters the browser bundle (`*.server.js`, `src/lib/server-fns.js`). Secrets, if ever added, are read with `secrets.get("NAME")` inside server functions only.

---

## 11. Importing listings from a spreadsheet

Admin-only, at `/import-pets`. Download the template from the page; one row per animal, up to 300 rows, comma/semicolon/tab separated.

```
name_en,name_he,species,breed_en,breed_he,gender,size,age_years,age_months,
availability,status,neighborhood_en,neighborhood_he,description_en,description_he,
care_needs_en,care_needs_he,photo_url,photo_file,rescue_name_en,rescue_name_he,
rescue_type,rescue_phone,rescue_whatsapp,rescue_email,good_with_kids,vaccinated,neutered
```

| Column group | Rules |
|---|---|
| `species` | `dog`, `cat` |
| `availability` | `adoption`, `fostering`, `both` |
| `status` | `available`, `in_foster`, `adopted` (default `available`) |
| Booleans | `yes` / `no` |
| `photo_url` | A direct image link, used as-is |
| `photo_file` | File name matched against the photos you select in the picker |

Photos chosen in the picker are uploaded to public storage — anyone with the link can open them. The preview lists every row with problems (missing name, unsupported value, no photo) before anything is written; only clean rows are imported.

---

## 12. Running, testing and publishing

| Task | Where |
|---|---|
| Preview and edit | Base44 editor (chat left, live app right) |
| Data, users, logs | Base44 dashboard — data views, App Users, Logs |
| Login methods, MFA | Dashboard → Settings → Authentication |
| Security scan | Dashboard → Security |
| Go live | **Publish** button at the top of the editor |
| Custom domain | Dashboard → Domains |

**Testing flows end to end.** Use the Testing Agent (test-tube icon in the side panel) and describe the goal in plain English, for example:

- "Save a pet while signed in and confirm it appears on Saved."
- "Publish an animal as a rescue worker who has registered rescue details."
- "Send an enquiry on a pet whose rescue has an email address."

**Before publishing**

1. Replace demo listings and shelters with real ones (or clear them).
2. Confirm the shelters directory numbers and hours.
3. Run the security scan and review findings.
4. Check one pet profile and one rescue page in both languages.

---

## 13. Conventions and troubleshooting

**Code conventions**

- Route files export `Route`; every other component is a default export named after its file.
- Imports use the `@/` alias. Icons: `lucide-react` only. UI primitives: `@/components/ui/*`.
- Tailwind class names are literal strings — never built by concatenation.
- Entities are read with `filter`/`list` (pages return `.items`), counted with `count`, grouped with `aggregate`.
- Writes go through server functions; lists refresh with `router.invalidate()`.

**Common symptoms**

| Symptom | Cause and fix |
|---|---|
| Saved list empty after signing in | Session still resolving — gate on `isLoadingAuth` |
| "Only rescue workers and veterinarians can add animals" | Community role on `/profile` is `adopter`, or rescue details are incomplete |
| Enquiry sent but no email arrived | Listing has no `rescue_email`, or the recipient blocked mail — the enquiry is still stored |
| Photo upload fails | File too large or not an image; try JPG/PNG |
| Hebrew text looks reversed | `<html dir>` not applied — `LanguageProvider` sets it on mount |
| Dark mode flashes light on load | The inline theme script in `__root.jsx` must stay before the app renders |
| A page renders blank for a signed-in member | Session-dependent pages are `ssr: false`; check the auth gate and loader |

---

## 14. Known limits and next steps

**Current limits**

- Adoption paperwork, contracts and home visits happen off-app.
- Enquiries are emailed to a rescue inbox; there is no rescue-side inbox screen.
- Alerts are in-app only — no push notifications or scheduled digests.
- No payments, donations or sponsorship flows.
- Shadow answers from listing data only; it cannot book a visit or contact a rescue.

**Sensible next steps**

1. Rescue-side enquiry inbox inside the app.
2. Scheduled email digest of new matches to members who opted in.
3. Fostering agreement and trial-period tracking.
4. Volunteer and donation pages for the participating rescues.
5. Map view of shelters and foster drop-off points.

---

*Documentation maintained alongside the app. Last reviewed: December 2026.*
