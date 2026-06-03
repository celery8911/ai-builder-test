---
name: AI Builder Ads
description: A restrained operations interface for advertiser onboarding, payment, and admin review.
colors:
  ink: "#17202A"
  mist: "#EEF3F6"
  page-bg: "#F7F9FA"
  steel: "#506170"
  moss: "#3E6B55"
  coral: "#C85F43"
  gold: "#B88A2B"
  white: "#FFFFFF"
  slate-border: "#E2E8F0"
  red-error-bg: "#FEF2F2"
  red-error-text: "#991B1B"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "normal"
  headline:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.moss}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-large:
    backgroundColor: "{colors.moss}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  status-chip:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.steel}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
---

# Design System: AI Builder Ads

## 1. Overview

**Creative North Star: "The Operations Ledger"**

AI Builder Ads should feel like a credible operating ledger for advertising: every order, payment, review action, and serving state has a clear place. The system is restrained, light, and task-first. It uses familiar product UI patterns so advertisers and admins can move through commercial workflows without learning a decorative interface.

The visual character is quiet and professional: cool neutral surfaces, white task panels, compact typography, visible focus states, and a moss green action color. The design explicitly rejects generic form-demo energy, marketing-page theatrics, over-produced AI SaaS styling, dark cinematic visuals, and any treatment that makes order, payment, or review state harder to scan.

**Key Characteristics:**

- Restrained B2B product UI with high state visibility.
- Light surfaces with white operational panels and cool neutral page background.
- Moss green reserved for primary action, current intent, and brand continuity.
- Compact, predictable tables and forms for repeat admin use.
- Rounded but disciplined components: 6px controls, 8px cards, full-radius status chips.

## 2. Colors

The palette is a restrained operations palette: cool neutral foundations, one trusted green primary, and warm accents reserved for status or emphasis.

### Primary

- **Moss Action** (#3E6B55): Primary action color for campaign creation, payments, review approval, focused links, and CTA previews. Use it sparingly so the next action is easy to find.

### Secondary

- **Coral Risk Accent** (#C85F43): Reserved for warnings, rejection context, or future destructive/attention states. Do not use as broad decoration.
- **Gold Review Accent** (#B88A2B): Used for pending-review emphasis and small brand accents on the entry page.

### Neutral

- **Ledger Ink** (#17202A): Primary text, selected filters, and the dark entry-panel surface.
- **Cool Mist** (#EEF3F6): App shell background, table headers, chips, and low-emphasis grouped areas.
- **Page Fog** (#F7F9FA): Browser/page background where the global root surface needs a softer neutral.
- **Steel Text** (#506170): Secondary labels, metadata, helper text, and table headers.
- **White Surface** (#FFFFFF): Cards, forms, panels, and task containers.
- **Slate Border** (#E2E8F0): Dividers, table boundaries, secondary button outlines, and input borders.

### Named Rules

**The One Action Color Rule.** Moss is the only primary action color. Do not introduce extra saturated CTA colors unless they represent a true semantic state.

**The Status Must Name Itself Rule.** Status colors must always appear with text labels, never as color-only indicators.

## 3. Typography

**Display Font:** System sans stack  
**Body Font:** System sans stack  
**Label/Mono Font:** No separate mono or label family is currently used.

**Character:** Typography is functional and familiar. It uses weight and spacing instead of decorative font choices, matching the product register's need for earned familiarity.

### Hierarchy

- **Display** (600, 3rem, tight): Public entry page headline only. Avoid using this scale inside dashboards or admin surfaces.
- **Headline** (600, 1.5rem, 1.3): Page titles such as Dashboard, Orders, Company profile, and Admin overview.
- **Title** (600, 1.125rem, 1.5): Card headings, panel titles, and task-section names.
- **Body** (400, 1rem, 1.5): Main prose and longer readable content. Keep explanatory copy concise.
- **Label** (500, 0.875rem, 1.5): Form labels, metadata, table headers, status context, and secondary navigation.

### Named Rules

**The Dashboard Scale Rule.** Authenticated product pages should stay on fixed rem sizes. Do not use fluid hero typography inside tools, forms, tables, side panels, or admin review pages.

## 4. Elevation

The system uses light elevation with `shadow-sm` and tonal separation. Cards and panels are white on a cool neutral background, with subtle shadows for grouping. Tables and dense review forms rely more on borders and dividers than on stacked shadows.

### Shadow Vocabulary

- **Panel Shadow** (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`): Standard card, metric tile, form group, and review panel shadow.
- **Border Divider** (`border-color: #E2E8F0`): Tables, secondary buttons, input boundaries, form subsections, and admin action boxes.

### Named Rules

**The Flat By Default Rule.** Use shadows for surface grouping, not decoration. Avoid combining strong borders with large decorative shadows.

## 5. Components

### Buttons

- **Shape:** Rounded medium controls (6px).
- **Primary:** Moss background with white text, medium font weight, and 8px 16px or 12px 20px padding depending on action weight.
- **Hover / Focus:** Hover moves primary actions toward ink. Keyboard focus uses a moss ring or outline with visible offset.
- **Secondary:** White background, slate border, ink text. Hover may shift border/text to moss for neutral actions or red for destructive actions.

### Chips

- **Style:** Full-radius pills with compact padding and medium label weight.
- **State:** Neutral chips use mist/steel. Selected filters use ink/white. Status chips use semantic color pairs and must include readable text.

### Cards / Containers

- **Corner Style:** 8px radius on cards and panels.
- **Background:** White surfaces over mist or page-fog backgrounds.
- **Shadow Strategy:** Standard cards use the panel shadow. Dense tables use a border wrapper and dividers.
- **Border:** Use slate borders for tables, inputs, action boxes, and secondary controls.
- **Internal Padding:** 20px for compact cards, 24px for main panels, 32px for auth cards.

### Inputs / Fields

- **Style:** White background, 1px border, 6px radius, 8px 12px internal padding.
- **Focus:** Use visible moss outline/ring. Focus treatment must be at least as visible as hover.
- **Error / Disabled:** Errors use red-tinted backgrounds with red text and a border where helpful. Disabled controls use low-contrast neutral surfaces plus explicit disabled cursor and text.

### Navigation

- **Style:** Top app shell with brand link at left and role-specific nav links at right.
- **Typography:** 0.875rem medium nav links in steel, shifting to ink or moss on hover/focus.
- **Mobile Treatment:** Header stacks vertically with wrapped nav links. Preserve tap targets and avoid horizontal overflow.

### Tables And Lists

- **Style:** Use bordered containers, mist header rows, slate dividers, and grid columns that collapse into stacked rows on smaller screens.
- **Density:** Admin lists can be denser than advertiser dashboards. Keep row spacing consistent and preserve readable metadata.

### Ad Preview

- **Style:** White bordered article with a neutral creative placeholder, compact text hierarchy, and moss CTA.
- **Rule:** Preview should represent the ad honestly. Do not over-style it beyond what the future placement can support.

## 6. Do's and Don'ts

### Do:

- **Do** keep `#3E6B55` as the primary action color and use it for the next obvious step.
- **Do** make order, payment, advertiser verification, review reason, and serving window visible near the decision point.
- **Do** use white panels on `#EEF3F6` or `#F7F9FA` so the product feels calm and operational.
- **Do** keep admin pages dense enough for queue scanning and repeated review work.
- **Do** preserve WCAG AA contrast, explicit form labels, and visible keyboard focus.
- **Do** keep dashboard and admin typography on fixed rem sizes.

### Don't:

- **Don't** make the product look like a generic form demo with no business flow.
- **Don't** make authenticated surfaces feel like a decorative marketing landing page.
- **Don't** lean into over-produced AI SaaS tropes, excessive gradients, glass panels, or ornamental cards.
- **Don't** use dark, cinematic, or futuristic visuals just because the product includes AI matching ideas.
- **Don't** bury order, payment, and review status behind vague labels.
- **Don't** use visual flair that makes admin review, payment, or campaign state harder to scan.
- **Don't** introduce extra primary CTA colors, display fonts in UI labels, or decorative motion that does not communicate state.
