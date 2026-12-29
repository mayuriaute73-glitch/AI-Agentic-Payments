# MunshiGuard AI: 3-minute demo

## Before you start

1. In `server`: `node reset.js`, then `node index.js`.
2. In `client`: `npm run dev`.
3. Keep `bill.jpg` and `bill2.jpg` easy to find.
4. Record a backup video, in case the internet or Gemini fails.

## Script

| Time | Do | Say |
|---|---|---|
| 0:00 | Show the screen | "A real supplier bill can still send money to a fraudster if the UPI ID is swapped." |
| 0:20 | Enter PIN, click Unlock | "Only the owner can upload, view or approve." |
| 0:30 | Upload `bill.jpg` | "Gemini reads the bill. Our code, not the AI, decides. All checks pass, so it makes a mock payment." |
| 1:00 | Upload `bill2.jpg` | "Same supplier, but the UPI ID has changed. Payment is paused." Point at both UPI IDs. |
| 1:35 | Upload `bill2.jpg` again | "A held bill cannot be submitted twice." |
| 1:50 | Click Approve on the held bill | "The owner calls the saved number, not one printed on the bill. Money goes to the saved UPI." |
| 2:15 | Upload `bill.jpg` again | "A paid bill is blocked." |
| 2:35 | Show summary cards, then the audit log and Export CSV | "Every decision is recorded." |
| 2:50 | Close | "AI reads. Code decides. The owner approves exceptions." |

## Likely questions

**Can the AI be tricked into paying?**
It has no payment function. Its output is validated and unknown fields are dropped. A wrong reading is still possible, so the rules check it against saved supplier and PO records.

**What if two uploads arrive together?**
The server reads the latest data after the AI call, so the second one sees the first payment. This works for one server. A database version needs a unique index.

**Is this real money?**
No. All payments are simulated.

**What is not done yet?**
User accounts, a database, deployment and a measured Hindi and Marathi benchmark.
