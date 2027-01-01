# MunshiGuard AI

**Bills In. Safe Payments Out.**

A guardrail-first supplier payment assistant for small shops. Built by Team NodeX for INCURSION 2027, RP-1 (Agentic Payments).

**Live demo:** https://ai-agentic-payments.onrender.com (the first load may take about a minute)

A genuine supplier bill can still lead to fraud if the UPI or bank details are swapped. MunshiGuard reads the bill, checks it, then pays (mock), holds or blocks it.

**AI reads. Code decides. The owner approves exceptions.**

## Architecture

![MunshiGuard AI architecture](code-map.png)

## How it works

1. Gemini extracts the details from the bill.
2. Zod validates every value, because AI output is untrusted.
3. JavaScript rules decide the result. Gemini has no payment function.

| Result | When |
| --- | --- |
| PAY | All checks pass |
| HOLD | Unknown supplier, unreliable reading, PO problem, changed payment details, weekly limit or cash reserve |
| BLOCK | Already paid, or already waiting for approval |

Payments always go to the saved supplier UPI, never to the one on the bill.

## Features

- Bill upload (JPG, PNG or PDF)
- Saved and bill UPI shown side by side on a mismatch, with the saved phone number
- Owner register and login (hashed password, 7-day token, lockout)
- Owner approval, rejection and correction of held bill details
- Payment rules screen with an auto-pay limit
- Dashboard summary cards and supplier spending chart
- Supplier and purchase order screens
- Read-only AI assistant
- Hindi and Marathi labels and voice input
- Audit log with CSV export

## Tech stack

**Frontend**

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

**Backend and database**

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?logo=zod&logoColor=white)
![Multer](https://img.shields.io/badge/Multer-FF6600)
![bcryptjs](https://img.shields.io/badge/bcryptjs-338033)

**AI and deployment**

![Gemini API](https://img.shields.io/badge/Gemini_API-8E75B2?logo=googlegemini&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?logo=render&logoColor=white)

## Run it

Create `server/.env`:

```
GEMINI_API_KEY=your_key
MONGODB_URI=your_connection_string
JWT_SECRET=at_least_32_random_characters
```

Terminal 1:

```bash
cd server
npm install
node index.js
```

Terminal 2:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173, create the owner account on the first run, then log in.

To reset the demo data, run `node reset.js` in `server`, delete the `main-v2` document in the Atlas `state` collection, then restart the server.

## Tests

In `server`:

```bash
node testpolicy.js
node testvalidate.js
node scenarios.js
```

`scenarios.js` checks the payment rules with seeded data. It does not measure how accurately Gemini reads bills.

## Limitations

- Prototype only: all payments are simulated and all data is made up.
- One owner account for one shop. To reset it, delete the `owner` document in the `users` collection and restart the server.
- Shop data is kept in a single MongoDB document, for a single running server.
- Files on the free hosting plan, such as logs, can be reset.
- Hindi and Marathi were tried on one typed sample bill each, not benchmarked.

## Planned

Separate database collections, separate accounts and data for each shop, Razorpay test mode and wider testing on real bill formats.
