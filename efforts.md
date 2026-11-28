# Care4 Project: Comprehensive Contribution & Payout Report
**Repository Analysis & Historical Audit**  
**Audit Date:** November 28, 2026 | **Total Branch Commits:** 66 | **Active Branches:** 13 local, 20 remote

---

## 1. Executive Summary & Final Payout Matrix

### Final Payout Matrix (100% Total)

| Contributor | Identities in Repo | In-Person Client Meetings | Key Responsibilities | Total Commits | Lines Churned | Final Payout % |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Anshaj** | `brolol`, `anshaj4` | **3 of 3 (100%)** | Lead Figma Designer + Slanted Hero + Product Detail Modal + HoReCa UX | 16 | 13,568 (33.8%) | **34%** |
| **Alan** | `Alan` | **0 of 3 (0%)** | Master Figma-to-Code Pipeline + Base React Architecture + WebP Scripts + DevOps | 15 | 11,424 (28.4%) | **25%** |
| **Aditya R** | `trixvenom12` | **2 of 3 (67%)** | Multi-Screen Display Scaling + Infinite SVG Marquee + Catalog Lookbook + Majority of Client Comment Revisions + QA Lead | 32 | 14,447 (36.0%) | **25%** |
| **Adithyan** | `iaminsane004-max` | **1 of 3 (33%)** | Figma Co-Designer + Commercial Hospitality Photography + Catalog Content | 2 | 735 (1.8%) | **16%** |

---

## 2. Weighting & Valuation Framework

Because code generation was handled via Antigravity AI, raw lines of code alone do not dictate payout. The real human effort was divided across 5 core pillars:

```
[Total Project Value: 100%]
│
├── 1. Physical Client Meetings & Feedback Loops (15%)
│    ├── Meeting 1 (Kickoff & Requirements): Anshaj + Aditya R
│    ├── Meeting 2 (Mid-Review & Layout Feedback): Anshaj + Aditya R
│    └── Meeting 3 (Pre-Launch & Polish Review): Anshaj + Adithyan
│
├── 2. Figma UI/UX Design Creation (25%) [Pure non-AI human creative work]
│    ├── Primary Visual Lead: Anshaj (~18%)
│    └── Assistant Designer: Adithyan (~7%)
│
├── 3. Codebase Architecture & Master Translation Prompt (25%)
│    └── Scaffolding, Routing, Components, Helper Scripts: Alan (25%)
│
├── 4. Iterative Prompting, Responsive QA & Multi-Screen Testing (25%)
│    ├── Display Scaling (100%/125%/150%), Viewport Fit, Marquee, Lookbook, Client Revisions: Aditya R (15.5%)
│    ├── Hero Redesign, Specs Modal, HoReCa Layout, Filters, Image Wiring: Anshaj (6.5%)
│    └── Layout Adjustments, 27-11 Client Revisions & Deployments: Alan (3%)
│
└── 5. Assets, Commercial Photography & Real Content (10%)
     ├── Real Hospitality Equipment Photos & Catalog Data: Adithyan (5.5% - includes vector asset oversight)
     ├── Scripted WebP Conversion, Asset Purge & AI Image Generation: Alan (2.5%)
     └── SVG Vectorization, Catalog Consolidation & Product Photos: Aditya R (2.0%)
```

---

## 3. Contributor Breakdown & Chronological Log

### 1. Anshaj (`brolol` & `anshaj4`) — 34%
* **Why 34%:** Highest overall ownership across client communication, pure manual Figma UI/UX design, and major UX/modal overhauls.
* **Total Git Activity:** 16 commits across `dev`, `anshaj/*` branches.
* **Churn:** 9,525 lines added, 4,043 lines deleted (13,568 total lines).
* **Client Meetings (100% Attendance):**
  * Attended **all 3 physical client meetings**. Led verbal design walkthroughs and gathered client direction.
* **Figma UI/UX Design (Lead):**
  * Conceptualized and built the master Figma mockups.
  * Defined typography, color palette, component grids, and overall brand identity.
* **Key Prompting & Engineering Milestones:**
  * **2026-10-06:** Built product detail modal with rich specs, left-sidebar filters, and enhanced hero visuals (`3b3759d`).
  * **2026-10-07:** Enlarged navbar logo and tuned typography hierarchy (`eebe00e`).
  * **2026-10-13:** Designed HoReCa single-line bullets layout, animated stats counter, and contact modal popup (`46afd58`, `6f9c415`).
  * **2026-10-20:** Revamped product catalog navigation with dark iconography (`a57f876`).
  * **2026-10-26:** Prompted hero section overhaul with slanted angled panels, diagonal blur, and Manrope font (`a1d85f7`).
  * **2026-10-29:** Refined footer phone wrap, social links, and catalog filters (`112ff6b`).
  * **2026-11-07:** Scaled catalog typography and removed planning estimate disclaimer (`aa3fb4c`).
  * **2026-11-11:** Merged product specifications from physical meeting feedback (`40c9fe7`, `614a73d`, `3567ffc`).
  * **2026-11-13:** Coordinated team updates on Discord and merged logo changes (`5b99397`, `a848f2d`).
  * **2026-11-21:** Expanded product detail modal (1360px dialog, 520px image sizing) and wired up 36 catalog images (`02d8f37`, `d13ede7`, `30b51b6`).

---

### 2. Alan (`Alan`) — 25%
* **Why 25%:** Built the entire technical foundation from Figma, automated asset/image pipelines, and handled Vercel deployments.
* **Total Git Activity:** 15 commits across `main`, `dev`, `alan/*` branches.
* **Churn:** 10,237 lines added, 1,187 lines deleted (11,424 total lines).
* **Client Meetings (0% Attendance):**
  * Did not attend in-person meetings; dedicated 100% of hours to technical setup, pipeline, revisions, and DevOps.
* **Architecture & Initial Master Prompting:**
  * **2026-10-03:** Formulated master prompt translating the entire Figma design into a production React + TypeScript + Vite codebase (`3d4ace4`, `25f1463`).
  * Created all core routes and pages: `HomePage.tsx`, `AboutPage.tsx`, `ProductPage.tsx`.
  * Scaffolded initial reusable components: `Navbar.tsx`, `Hero.tsx`, `CategoriesSection.tsx`, `BrandsSection.tsx`, `ValueProps.tsx`, `AboutSnippet.tsx`, `QuoteModal.tsx`, `Footer.tsx`.
* **Automation Scripts, Revisions & DevOps:**
  * Authored `parse_figma.js`, `scripts/convert_and_replace.mjs`, and `scripts/analyze_images.mjs`.
  * Converted raw heavy PNGs into optimized WebP images (`c1ab26b`) and purged unused assets (`5a97536`).
  * **2026-10-14:** Built the Coming Soon maintenance page for the production domain (`69b7f8d`, `1a697aa`, `6048313`).
  * Managed Vercel production deployment triggers and branch merges (`a8f1806`, `43bdf93`).
  * **2026-11-16:** Resolved responsive hero alignment issues (`f761dae`).
  * **2026-11-28:** Implemented 27-11-2026 client email revisions — Linen Curtains specs, 13 Kitchen Equipments specs/taglines, Dosa Plate/Tawa revision, grid card taglines, generated Glass Covers & Glass Coasters photo, 2 mobile numbers + WhatsApp link, Google Maps shortlink, Contact Modal cleanup (`363bd2a`).

---

### 3. Aditya R (`trixvenom12`) — 25%
* **Why 25%:** Highest commit volume (32 commits) and screen-time QA; handled most of the ongoing client revisions and comment fixes (even where not explicitly detailed in commit messages), multi-screen display scaling, catalog lookbook, and SVG conversions.
* **Total Git Activity:** 32 commits (48.5% of all commits) across `aditya/*` branches.
* **Churn:** 7,976 lines added, 6,471 lines deleted (14,447 total lines).
* **Client Meetings (67% Attendance):**
  * Attended **Meeting 1 (Kickoff)** and **Meeting 2 (Review)** alongside Anshaj.
  * Collected technical and layout requests from the client.
* **Responsive QA & Multi-Screen Viewport Engineering:**
  * Highest active screen-time testing layout behavior on different monitors.
  * Solved monitor scaling: engineered viewport height tiers in `Hero.tsx` ensuring zero-scroll visibility across 100%, 125%, and 150% Windows display scaling settings (`4b68e4d`, `76d31b8`, `ed41d3c`).
  * Restructured catering, hotel, and restaurant headers to fit single-line viewports (`969fe25`).
* **Marquee, Catalog Polish & Client Revisions:**
  * **2026-10-08:** Built continuous infinite scrolling client logo marquee (`0949057`, `a7342d8`, `6a37979`, `03b6167`).
  * **2026-10-23 – 10-25:** Overhauled product catalog into Interactive Department Lookbook with high-res commercial photography (`fb810f6`, `d927b46`).
  * **2026-11-12:** Converted all client logos and brand icons to SVG assets (`ea046c1`).
  * **2026-11-15 – 11-17:** Consolidated Ocean glassware, Finware melamine, technical specifications, and linen photography (`07a86fa`, `de423e2`).
  * **2026-11-21:** Incorporated client revisions for linen, guest amenities, kitchen equipment, preferred brands, and updated 5 commercial kitchen photos (`6f87444`, `7de9547`, `17efcfa`).

---

### 4. Adithyan (`iaminsane004-max`) — 16%
* **Why 16%:** Co-designed Figma layouts, attended Meeting 3, and audited & replaced generic stock images with authentic hospitality photography.
* **Total Git Activity:** 2 commits across `dev` / `amdbi/*` branches.
* **Churn:** 594 lines added, 141 lines deleted (735 total lines).
* **Client Meetings (33% Attendance):**
  * Attended **Meeting 3** alongside Anshaj for the final pre-launch review.
* **Figma Co-Design:**
  * Assisted Anshaj with visual layout, ideation, and asset selection in Figma.
* **Authentic Hospitality Content, Photography & Vector Assets:**
  * **2026-10-17:** Audited the site to remove generic placeholder stock images (e.g., unrelated smiling people).
  * Sourced authentic commercial hospitality photography: polymer bins, cleaning chemicals, commercial kitchen supplies, and hotel tableware (`3b96363`).
  * Updated catalog classifications, branding logos, contact modal fields, and layout fixes (`a6fc9a1`).

---

## 4. Final Payout Calculation Table (Updated Nov 28, 2026)

*(₹12,000 already received and split equally at ₹3,000 per person; ₹12,000 remaining.)*

| Contributor | Share % | For ₹24,000 | Left to Get (After ₹3,000 Paid) |
| :--- | :--- | :--- | :--- |
| **Anshaj** | **34%** | ₹8,160 | ₹5,160 |
| **Alan** | **25%** | ₹6,000 | ₹3,000 |
| **Aditya R** | **25%** | ₹6,000 | ₹3,000 |
| **Adithyan** | **16%** | ₹3,840 | ₹840 |
| **Total** | **100%** | **₹24,000** | **₹12,000** |
