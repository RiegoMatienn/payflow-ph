---
name: payroll-math-verifier
description: "Writes and runs unit test assertions for Philippine payroll calculations including SSS MSC brackets, PhilHealth, Pag-IBIG, BIR withholding tax, and DOLE OT. Use after modifying payroll calculation utilities."
---

# Payroll Math Verification Protocol

Whenever payroll calculation functions are created or updated:

1. **Test 4 Boundary Cases** via a lightweight local test script (`node --test` or `vitest run`):
   - **Tax-Exempt Earner (₱15,000/mo basic, 0 OT):** Verify SSS MSC = ₱15,000 (₱750/mo employee), PhilHealth = ₱375/mo, Pag-IBIG = ₱200/mo, Withholding Tax = ₱0.
   - **Mid-Bracket Taxable Earner (₱25,000/mo basic, 4 hrs ordinary OT):** Verify SSS MSC = ₱25,000 (₱1,250/mo), PhilHealth = ₱625/mo, Pag-IBIG = ₱200/mo, and non-zero BIR withholding tax.
   - **Ceiling-Capped Earner (₱120,000/mo basic):** Verify SSS employee share caps at ₱1,750/mo (₱35,000 MSC), PhilHealth caps at ₱2,500/mo (₱100,000 ceiling), and Pag-IBIG caps at ₱200/mo.
   - **Rounding Precision:** Confirm all currency outputs round cleanly to 2 decimal places (`Math.round(val * 100) / 100`) with zero `NaN` or floating-point drift.
2. **Fix Before Finishing:** If any assertion fails, patch the calculation utility and re-run the test before reporting completion.