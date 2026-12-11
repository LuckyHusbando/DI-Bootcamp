# Animal Lovers Unite · Be'er Sheva

### A bilingual pet adoption and fostering platform for the Negev

**Created by Derek Pursell** · Developer's Institute **Generative AI Program**, Part Time **2026**

---

## Overview

Animal Lovers Unite connects the people of Be'er Sheva with the dogs and cats waiting for a home in their own city. Instead of hunting through scattered Facebook groups and phone numbers, adopters and fosterers meet local animals in a swipe-style deck, read each animal's full story, and reach the rescue that cares for it — in English or Hebrew, on any device.

The app's job ends at the match: the adopter contacts the rescue directly, and the rescue arranges the meeting, the trial period and the paperwork.

**Built with generative AI, for a real community need.**

---

## Purpose

Be'er Sheva has an active rescue scene — a municipal shelter, small rescues and volunteer groups — but no single place where an adopter can see what is available tonight, in which neighbourhood, and who to call. Animals stay longer in cages, and would-be adopters give up.

This app closes that gap:

- **One shared catalogue** of adoptable and fosterable animals in the city.
- **A decision that takes seconds** — swipe right to save, swipe left to pass.
- **Direct contact**, with no middleman and no form that goes nowhere.
- **A path for students**, since Be'er Sheva's large student population is an ideal fostering community but rarely knows how short-term fostering works.
- **A guide that answers questions** at any hour, in either language, so nobody has to guess what adoption involves.

---

## Who it's for

| Audience | What they get |
|---|---|
| **Adopters** | A filtered deck of local pets, full profiles, saved lists and one-tap contact |
| **Fosterers (many BGU students)** | Pets marked for fostering, a guide to student fostering, and a milestone log |
| **Rescues & volunteer groups** | A place to publish animals, post updates and receive enquiries |
| **Veterinarians** | The same publishing tools, for animals in their care |
| **The wider community** | A directory of every organisation working with animals in Be'er Sheva |

---

## Features

### Discover and match

- **Swipe deck** of dogs and cats — swipe right to save, left to pass, with a heart button for desktop.
- **Filters** for availability (adoption / fostering / both), species, breed, and hiding already-adopted pets.
- **Pet profiles** with photos, breed, age, size, area of the city, care needs, health and child-compatibility facts, and **Negev-specific desert care notes**.
- **Saved pets** kept on the account, so the list survives a new phone or a cleared browser.
- **Status-change alerts** when a pet you saved has been adopted, moved to foster care, or become available again.

### Contact and follow-through

- **Call or WhatsApp** the rescue, with a preview of the pre-filled message before it opens.
- **In-app enquiry** that emails the rescue your name, account email, phone and message — and is always recorded, even for rescues that take enquiries by phone only.
- **Adoption history** — a personal record of every animal you brought home, with date and notes.
- **Fostering milestones** — short updates a fosterer posts on a pet's page, collected in one timeline.
- **Rescue updates** — the organisation's own posts, so followers see how an animal is doing.

### For rescues and clinics

- **Publish animals** with bilingual names and descriptions, photo, care needs and contact channels.
- **Verified rescue details** — business name, licence number and contact phone are required before listing.
- **Bulk import** of listings from a CSV spreadsheet, with a downloadable template and a row-by-row validation preview.
- **Enquiry inbox** by email, with every enquiry also stored in the app.

### AI features

- **Shadow**, an in-app guide: a calm, witty street cat from the municipal shelter roof who answers questions about adoption, fostering, student life with a pet, and the animals currently listed — in English or Hebrew. Shadow is grounded in live listing data, so it never invents a pet or a phone number, and answers nine questions a visitor a day — one for each of a cat's lives.

### Bilingual and accessible by design

- **Full English and Hebrew** interface, with right-to-left layout for Hebrew.
- **Bilingual content** at the field level — every animal and shelter is stored in both languages.
- **Light and dark themes**.
- **Responsive, mobile-first layout** — installable to a phone's home screen, with contact actions pinned within thumb reach.
- **Care guides matched to experience level**, for first-time owners and experienced fosterers alike.

### City directory

- **Rescues and shelters of Be'er Sheva** in one page: municipal shelter, rescues and volunteer groups, with phone, clinic line, WhatsApp, email, address, opening hours and adoption days.

---

## How it works

```
Adopter                         App                            Rescue
   │                             │                               │
   ├── swipe / filter ──────────►│  Pet listings                 │
   │                             │                               │
   ├── open profile ────────────►│  Photos, care, desert notes   │
   │                             │                               │
   ├── save ────────────────────►│  Saved list + status alerts   │
   │                             │                               │
   ├── "I'm interested" ────────►│  Interest record ────────────►│  Email + in-app record
   │                             │                               │
   └── call / WhatsApp ────────────────────────────────────────►│  Meeting arranged off-app
```

1. A rescue publishes an animal with bilingual copy, a photo and its contact details.
2. Visitors browse the deck, filter it, and save the animals they like.
3. Interest is expressed in one of three ways: an in-app enquiry, a WhatsApp message, or a phone call.
4. The rescue replies and arranges a meeting. The app's role ends there.
5. The adopter can record the adoption in their personal history; a fosterer can log milestones along the way.

---

## Technology

| Layer | Choice |
|---|---|
| **Framework** | TanStack Start (React 19) with file-based routing, server-rendered |
| **Styling** | Tailwind CSS with a warm sand-and-terracotta token system, shadcn/ui primitives |
| **Motion** | Framer Motion for the swipe deck |
| **Backend** | Base44 entities, row-level security and server functions |
| **AI** | Base44 Core integrations — language model for Shadow, with a nine-questions-a-day limit per visitor |
| **Auth** | Base44 authentication: email and password, one-time codes, social sign-in, MFA |
| **Hosting** | Base44 on Cloudflare Workers |

No third-party API keys are required — the AI features run on the platform's own integrations.

---

## Getting started

**For visitors:** open the app's link on any phone, tablet or computer. Adding it to your home screen takes two taps — see **[INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md)** for step-by-step instructions per device, plus account setup and troubleshooting.

**For the app owner:** publish the app from the Base44 editor and share the resulting link. The link is what visitors open and what they install.

**For developers:**

```bash
npm ci
base44 login     # once per machine
base44 link      # once per clone
base44 dev       # local backend + app together
```

```bash
npm run build    # production build
base44 deploy    # or publish from the Base44 builder
```

---

## Documentation

| Document | Contents |
|---|---|
| **[DOCUMENTATION.md](./DOCUMENTATION.md)** | Product overview, routes, roles and access, data model, server API reference, AI features, translation, design system, CSV import, troubleshooting |
| **[INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md)** | Device-by-device installation, first-time setup, rescue accounts, privacy notes |

---

## Data and privacy

- Saved pets, alerts, adoptions and fostering logs belong to the signed-in member's account.
- Rescues own their listings; only the app admin can edit or remove them directly.
- Enquiries share the member's name, account email and optional phone with that rescue only.
- Pet photos published in a listing are **stored publicly — anyone with the link can open them**.
- Shadow's daily question count is stored per visitor and is never shown to anyone else.
- Row-level security on every entity keeps one member's records out of another's view.

---

## Roadmap

Ideas that fit the app's purpose without changing it:

- A rescue-side enquiry inbox inside the app.
- Scheduled email digests of new matches for members who opt in.
- Fostering agreement and trial-period tracking.
- Volunteer and donation pages for participating rescues.
- A map of shelters and foster drop-off points.

---

## Acknowledgements

Built as a project for the **Developer's Institute Generative AI Program (Part Time, 2026)** by **Derek Pursell**, for the adopters, fosterers, volunteers and rescue workers of Be'er Sheva.

The animals in the demo listings are examples. The rescues in the city directory are real organisations — please call ahead, as hours change often.

---

# Hi, I'm Derek Pursell 👋

**Data Analyst | Business & Financial Insights**

I bridge data analytics, financial operations, and billing logic to turn raw data into actionable business intelligence. With a background in tax operations, billing claims analysis, and data analytics, I specialize in cleaning messy data, uncovering trends, and building intuitive visual dashboards.

---

### 🛠️ Tech Stack & Tools
- **Languages:** Python (Pandas, NumPy, Matplotlib, Seaborn), SQL (PostgreSQL, SQL Server)
- **Data Visualization:** Tableau, Power BI, Excel
- **Data Workflow:** Data Cleaning, Exploratory Data Analysis (EDA), ETL Pipelines, Statistical Analysis

---

### 📊 Featured Data Projects
- 🎮 **[Decadal Video Game Market Analysis (2008–2018)](#)** — SQL & Python analysis evaluating industry revenue shifts, platform dominance, and regional trends over 10 years, featured on Tableau Public.
- 🧹 **[Data Cleaning & Prep Pipeline](#)** — End-to-end Python script handling missing values, standardizing formats, and removing anomalies from raw datasets.
- 📈 **[Exploratory Data Analysis (EDA) Showcase](#)** — Python notebook uncovering correlations, distribution anomalies, and actionable business insights.

---

### 📬 Connect with Me
- **LinkedIn:** [linkedin.com/in/derek-pursell](#)
- **Tableau Public:** (https://public.tableau.com/app/profile/derek.pursell/viz/TheVideoGameIndustry-2008-2018-KeyInsights/Dashboard)(#)
- **Email:** [DEP1919@gmail.com]]


---

<p align="center"><em>Find your next best friend in the Negev.</em></p>
