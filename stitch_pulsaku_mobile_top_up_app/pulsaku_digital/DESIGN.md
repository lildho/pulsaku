---
name: PulsaKu Digital
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#434655'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#747686'
  outline-variant: '#c4c5d7'
  surface-tint: '#2151da'
  primary: '#0037b0'
  on-primary: '#ffffff'
  primary-container: '#1d4ed8'
  on-primary-container: '#cad3ff'
  inverse-primary: '#b7c4ff'
  secondary: '#855300'
  on-secondary: '#ffffff'
  secondary-container: '#fea619'
  on-secondary-container: '#684000'
  tertiary: '#004f35'
  on-tertiary: '#ffffff'
  tertiary-container: '#006a48'
  on-tertiary-container: '#60eeb1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001551'
  on-primary-fixed-variant: '#0039b5'
  secondary-fixed: '#ffddb8'
  secondary-fixed-dim: '#ffb95f'
  on-secondary-fixed: '#2a1700'
  on-secondary-fixed-variant: '#653e00'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

The design system embodies a modern, friendly fintech and telecommunications utility tailored for everyday Indonesian consumers and digital-savvy mobile users. It projects speed, transparency, and approachable efficiency—dispelling the confusion often associated with data package quotas, validity periods, and top-up transactions.

The visual style blends modern corporate clarity with warm consumer-fintech accessibility:
- **Atmosphere:** Clean, bright, and effortless. Interfaces feel lightweight and reassuring, minimizing cognitive load during financial checkouts.
- **Affordances:** Tactile feedback, crisp micro-states, and recognizable telecommunications badges (Telkomsel, Indosat, XL, Tri, Smartfren) integrated smoothly within a unified card framework.
- **Tone & Copy:** Friendly, instructional Indonesian copy (*"Beli Pulsa & Kuota Tanpa Ribet"*), using standard localized conventions (e.g., thousands separated by dots: `Rp 50.000`, data capacities labeled clearly as `14 GB / 30 Hari`).

## Colors

The palette balances utility and warmth to deliver instant visual trust:
- **Primary (`#1D4ED8`):** A vibrant cobalt blue representing reliability, speed, and standard telecom confidence. Used for primary CTAs, active tab indicators, key interactive elements, and focused field borders.
- **Secondary / Accent (`#F59E0B`):** Warm amber/yellow used for high-value alerts, promo highlights, flash deals, cashback badges, and loyalty point counters.
- **Tertiary (`#10B981`):** An emerald green indicating successful transactions, active subscription statuses, and instant confirmation states.
- **Neutral (`#64748B`):** Slate gray spectrum anchoring page borders, subdued secondary text, and icons.
- **Canvas & Surface:** Base page background rests on `#F8FAFC`, with card and sheet surfaces elevated via pure white (`#FFFFFF`) to ensure maximum legibility against daylight conditions on mobile screens.

## Typography

The typographic hierarchy uses **Inter** across all UI layers to ensure maximum legibility for numerical inputs, tabular monetary figures, and multi-tier package descriptions.

- **Monetary Alignment:** All pricing representations (e.g., `Rp 100.000`) utilize font features with tabular numbers (`tnum`) to maintain clean baseline alignment across denomination grids.
- **Package Hierarchy:** Denomination titles (e.g., `Pulsa 50.000` or `Freedom Internet 30GB`) take `headline-sm` or `label-lg`, with quota breakdowns and validity durations set in `body-sm` using neutral slate tones.
- **Localization:** Indonesian phrasing requires slightly more horizontal buffer than English; labels must accommodate descriptive multi-word actions (`Lanjutkan Pembayaran`, `Masukkan Nomor HP`).

## Layout & Spacing

The layout is built around a mobile-first responsive architecture that smoothly accommodates both handheld phone flows and wide desktop browsing:
- **Mobile (< 768px):** Single-column stacked layout with an upper limit container width of 480px centered on larger phone displays. The outer margin is `margin-mobile` (16px), with component-to-component gaps of `space-md` (16px).
- **Tablet & Desktop (≥ 768px):** A maximum content constraint of 1024px or 1200px centered canvas. Uses a fluid 12-column grid system with 24px margins (`margin`) and 16px to 24px gutters. A split-column pattern is preferred on desktop: left 7 columns for phone input and catalog selection, right 5 columns for transaction summaries and sticky payment drawers.
- **Rhythm:** An 8px baseline scale governs all margins and paddings, with 4px (`space-xs`) reserved for tight metadata pairings (such as chip icons to labels or currency symbols to numerals).

## Elevation & Depth

Visual depth is achieved through delicate ambient diffusion rather than heavy drop shadows, reinforcing an airy, modern web app texture:

- **Flat Canvas:** The background sits at `#F8FAFC`.
- **Card Tier (Elevation 1):** White containers (`#FFFFFF`) feature a subtle boundary border (`1px solid #E2E8F0`) and an ambient shadow: `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.04)`.
- **Interactive Hover / Selected Tier (Elevation 2):** When a user taps or hovers over a denomination card, it transitions to a primary tint border (`#1D4ED8`) and elevates slightly: `box-shadow: 0 4px 6px -1px rgba(29, 78, 216, 0.08), 0 2px 4px -2px rgba(29, 78, 216, 0.04)`.
- **Floating Modals / Payment Drawers (Elevation 3):** Bottom sheets on mobile and centered modal dialogues on desktop use a deeper ambient shadow: `box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.08)` over a dim backdrop overlay (`rgba(15, 23, 42, 0.45)`).

## Shapes

The design system enforces a consistent **12px (`rounded-lg`)** curvature for core UI cards, form containers, and interactive tiles:
- **Base Cards & Inputs:** Exactly 12px (`0.75rem` / `rounded-lg`) matching the requested aesthetic.
- **Small Controls & Chips:** 8px (`0.5rem` / standard rounded) to 9999px (full pill) for category filters (*Semua*, *Pulsa*, *Paket Data*, *Roaming*).
- **Primary Buttons:** 12px corner radius for standard action buttons; circular or pill geometry for floating actions and contact picker shortcuts.
- **Status Badges & Tags:** 6px to 8px soft corners to nest comfortably within the 12px parent card corners.

## Components

### 1. Phone Number Input with Auto-Operator Detection
- **Structure:** Floating or labeled text field with an embedded contact book trigger icon and automatic cellular provider logo detection (e.g., Telkomsel red badge, Indosat yellow badge) appearing dynamically after the 4th digit prefix (`0812`, `0857`, etc.).
- **States:** Default border `#E2E8F0`, active focus ring in `#1D4ED8` (2px), error state `#EF4444`.

### 2. Denomination & Package Cards (Pulsa / Kuota Tiles)
- **Structure:** Crisp white card with 12px rounded corners. Displays the face value (`Rp 50.000`) or quota volume (`25 GB`), sub-breakdowns (Main Quota + App Quota), validity tag (`Aktif 30 Hari`), and the retail price.
- **Selected State:** Outlined with a 2px `#1D4ED8` border, subtle blue-tinted background (`#EFF6FF`), and a checkmark icon in the upper-right corner.
- **Promo Badges:** Pill-shaped badge anchored at the top-left corner in `#F59E0B` with white or deep amber text (*"Hemat 20%"* or *"Flash Sale"*).

### 3. Action Buttons
- **Primary:** Background `#1D4ED8`, text `#FFFFFF`, font `label-lg`, 12px rounded corners, height 48px on mobile for generous touch targets.
- **Secondary / Ghost:** Outlined border `1px solid #CBD5E1`, text `#1E293B`, background `#FFFFFF`.
- **Disabled State:** Background `#E2E8F0`, text `#94A3B8`, cursor `not-allowed`.

### 4. Category Filter Chips
- **Design:** Compact horizontal pill bars for quick package type switching (*Pulsa Reguler*, *Unlimited*, *Masa Aktif*, *Harian*).
- **State:** Inactive chip uses `#F1F5F9` surface with `#475569` text; active chip uses `#1D4ED8` background with `#FFFFFF` text.

### 5. Payment Method Selector & Summary Drawer
- **Structure:** Radio selection list presenting Indonesian payment channels: QRIS, e-Wallets (GoPay, OVO, DANA, ShopeePay), and Virtual Accounts (BCA, Mandiri, BRI).
- **Summary:** Line items showing Nominal, Biaya Admin, and Promo Potongan, concluding in an emphatic `Total Pembayaran: Rp 51.500`.

### 6. Transaction Status Screen
- **Elements:** Large animated tertiary green status icon (`#10B981`), transaction reference number (`No. Transaksi`), telephone number recipient, copy-to-clipboard buttons, and a primary button to download receipt or return home.