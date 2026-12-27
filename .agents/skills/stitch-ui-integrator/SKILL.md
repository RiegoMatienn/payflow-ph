---
name: stitch-ui-integrator
description: "Binds React state, localStorage persistence, and event handlers to exported Google Stitch UI components while preserving existing Tailwind CSS styling. Use when wiring frontend components to data."
---

# Google Stitch UI Integration Rules

When connecting exported Stitch HTML/JSX components to application logic:

- **Zero Visual Drift:** Keep all existing Tailwind utility classes, color tokens, spacing, and layout hierarchy intact unless explicitly asked to restyle.
- **Extract Logic Out of JSX:** Keep math, state persistence (`localStorage`), and CSV formatting in `src/utils/` or custom hooks (`src/hooks/`) rather than inside UI component files.
- **Seed Realistic Initial State:** On first load when `localStorage` is empty, populate 4–5 sample Philippine employees and one active semi-monthly `Draft` pay period so the dashboard renders immediately without empty-state errors.
- **Lock Approved Runs:** When a pay period status is `Approved` or `Paid`, disable hour inputs and show a read-only badge rather than deleting historical entries.