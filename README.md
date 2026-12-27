# MunshiGuard AI

A guardrail-first supplier payment agent for small shops. Built by Team NodeX for INCURSION 2027, RP-1 (Agentic Payments).

A genuine supplier invoice can still lead to fraud if the UPI or bank details are swapped. MunshiGuard reads the bill, checks it, and pays (mock), holds or blocks it.

**AI reads. Code decides. The owner approves exceptions.**

## How it works

1. Gemini extracts the details from the bill.
2. JavaScript checks: read confidence, duplicate, PO match, payment detail change, weekly limit and cash reserve.
3. Safe bills get a mock payment, risky ones wait for the owner, duplicates are blocked.

Gemini has no payment function. Payments go to the saved supplier UPI.

## Tech stack

React, Tailwind CSS, Node.js, Express, Multer, Gemini API, local JSON storage.

## Run it

Create `server/.env`:

```
GEMINI_API_KEY=your_key
OWNER_PIN=choose_a_pin
```

Terminal 1:

```bash
cd server
npm i
node index.js
```

Terminal 2:

```bash
cd client
npm i
npm run dev
```

Open http://localhost:5173.

## Limitations

Prototype only: mock payments, synthetic data and a single owner PIN.

## Planned

MongoDB Atlas, Razorpay test mode, voice input, supplier management and Marathi/Hindi testing.