---
name: Lumina Enterprise
colors:
  surface: '#121414'
  surface-dim: '#121414'
  surface-bright: '#37393a'
  surface-container-lowest: '#0c0f0f'
  surface-container-low: '#1a1c1c'
  surface-container: '#1e2020'
  surface-container-high: '#282a2b'
  surface-container-highest: '#333535'
  on-surface: '#e2e2e2'
  on-surface-variant: '#ccc3d8'
  inverse-surface: '#e2e2e2'
  inverse-on-surface: '#2f3131'
  outline: '#968da1'
  outline-variant: '#4a4455'
  surface-tint: '#d3bbff'
  primary: '#d3bbff'
  on-primary: '#40008d'
  primary-container: '#7d39eb'
  on-primary-container: '#eddfff'
  inverse-primary: '#752ee3'
  secondary: '#c5fe32'
  on-secondary: '#263500'
  secondary-container: '#aae100'
  on-secondary-container: '#476000'
  tertiary: '#c6c6c6'
  on-tertiary: '#303030'
  tertiary-container: '#666666'
  on-tertiary-container: '#e5e5e5'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ebddff'
  primary-fixed-dim: '#d3bbff'
  on-primary-fixed: '#260059'
  on-primary-fixed-variant: '#5b00c4'
  secondary-fixed: '#bdf527'
  secondary-fixed-dim: '#a3d800'
  on-secondary-fixed: '#151f00'
  on-secondary-fixed-variant: '#394d00'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1b1b1b'
  on-tertiary-fixed-variant: '#474747'
  background: '#121414'
  on-background: '#e2e2e2'
  surface-variant: '#333535'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for high-performance enterprise environments, specifically targeting inventory logistics and workforce management. The brand personality is **precise, futuristic, and authoritative**, designed to make complex data sets feel manageable and visually engaging.

The aesthetic follows a **Glassmorphic / Dark-Modern** direction. It utilizes deep, ink-like backgrounds contrasted with semi-transparent, vibrant surfaces. The goal is to evoke a "Mission Control" emotional response—where the user feels in total command of the data. 

**Key Visual Principles:**
- **Luminance over Flatness:** Use light as a functional tool to highlight active states and critical inventory alerts.
- **Structural Transparency:** Depth is created through layers of frosted surfaces, ensuring the UI feels lightweight despite being data-dense.
- **Enterprise Precision:** While the style is cutting-edge, the functional requirements of an inventory system—readability, scannability, and clear status indicators—remain the top priority.

## Colors

The palette is built on high-contrast neon accents against a "True Black" and "Midnight Navy" foundation. 

- **Primary (Violet):** Used for primary actions, branding elements, and "In-Attendance" or "In-Stock" positive states. It represents the core energy of the system.
- **Accent (Lime):** Reserved for high-priority calls to action, success notifications, and real-time inventory updates. Due to its high vibration, it should be used sparingly as a "glowing" highlight.
- **Neutral/Background:** The background is near-black (#08080C) to maximize the "pop" of the glass cards. White is used primarily for high-readability text and icons.
- **Functional Semantics:**
    - **Violet Glow:** Selected states and focus indicators.
    - **Lime Pulse:** System "Live" status or "Low Stock" warnings (when shifted toward yellow).

## Typography

This design system uses a trio of typefaces to separate hierarchy and intent:

1. **Hanken Grotesk (Headers):** Chosen for its sharp, contemporary geometry. It provides a clean, professional look for dashboard titles and inventory categories.
2. **Geist (Body):** A highly legible sans-serif optimized for modern screens. Use this for all descriptions, employee names, and list items.
3. **JetBrains Mono (Data/Labels):** Used for SKU numbers, timestamps, quantities, and attendance logs. The monospaced nature ensures that columns of numbers align perfectly for easy scanning.

**Scaling Strategy:** Use `display-lg` exclusively for hero dashboard metrics (e.g., "Total Units"). For mobile, use the `-mobile` variants to ensure headlines don't consume more than 25% of the viewport.

## Layout & Spacing

The layout utilizes a **12-column fluid grid** for desktop and a **4-column grid** for mobile. 

**Model:**
- **Sidebar:** Fixed at 260px for navigation.
- **Main Content:** Fluid glass containers that expand to fill the screen width.
- **Spacing Rhythm:** Based on an 8px scale. `24px` (md) is the standard padding for all dashboard cards to maintain a spacious, professional enterprise feel.

**Breakpoints:**
- **Mobile (<768px):** Single column stack. Margin reduced to 16px. Glass blur is reduced to improve performance on mobile processors.
- **Tablet (768px - 1200px):** 2-column layout for cards. Sidebar collapses to icons only.
- **Desktop (>1200px):** Full 12-column layout with a 32px safe margin.

## Elevation & Depth

Depth is achieved through **Backdrop Blurs** and **Radial Glows** rather than traditional dropshadows.

1. **Base Layer:** The deepest background (#08080C) with a subtle grain texture.
2. **Card Layer (The Glass):** Semi-transparent surface (`rgba(255, 255, 255, 0.05)`) with a `20px` backdrop-filter blur.
3. **Borders:** Every card must have a `1px` solid border using a white-to-transparent linear gradient (top-left to bottom-right) to catch the "light."
4. **Accent Glow:** Interactive elements (like a selected attendance record) should feature a `40px` soft radial blur behind the element using the Primary Violet color at 20% opacity. This creates a "luminescent" effect as if the UI is glowing from within.

## Shapes

The design system uses a **Rounded (Level 2)** shape language to soften the high-tech aesthetic, making it feel more approachable for daily use.

- **Standard Cards/Inputs:** `0.5rem (8px)` corner radius.
- **Buttons/Large Containers:** `1rem (16px)` (rounded-lg) to distinguish them from data cells.
- **Status Chips:** `3rem (48px)` (pill-shaped) to clearly separate them from the grid-based layout of inventory lists.

## Components

### Buttons
- **Primary:** Violet background with white text. Apply a subtle outer glow (Primary color, 15% opacity) on hover.
- **Ghost:** 1px Lime border with Lime text. Used for secondary actions like "Export CSV".

### Input Fields
- **Search/Forms:** Dark background (`rgba(0,0,0,0.4)`) with a 1px `border_subtle`. On focus, the border changes to Primary Violet with a 2px outer glow.

### Cards
- **Stat Cards:** Must include a JetBrains Mono "Label" at the top and Hanken Grotesk "Display" metric in the center.
- **Glass Effect:** All cards must use `backdrop-filter: blur(20px)` to ensure content behind them doesn't interfere with readability.

### Chips & Badges
- **Attendance Status:** "Present" (Violet pill), "Late" (Amber/Lime pill), "Absent" (Dark grey pill).
- **Stock Levels:** Use Lime text for "In Stock" and white text with a 1px Violet border for "Low Stock."

### Lists & Tables
- **Zebra Striping:** Use `rgba(255, 255, 255, 0.02)` for alternating rows.
- **Hover State:** Entire row should brighten to `rgba(255, 255, 255, 0.08)` and show a 2px Violet vertical bar at the start of the row.

### Inventory Grid
- Use the **Lime Accent** for barcode scans or item selection indicators to ensure high visibility in warehouse environments.