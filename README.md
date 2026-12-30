MunshiGuard AI

Bills In. Safe Payments Out.

A guardrail-first supplier payment assistant for small shops. Built by Team NodeX for INCURSION 2027, RP-1 (Agentic Payments).

A genuine supplier bill can still lead to fraud if the UPI or bank details are swapped. MunshiGuard reads the bill, checks it, then pays (mock), holds or blocks it.

AI reads. Code decides. The owner approves exceptions.

How it works
Gemini extracts the details from the bill.
Zod validates every value, because AI output is untrusted.
JavaScript rules decide the result. Gemini has no payment function.
Result	When
PAY	All checks pass
HOLD	Unknown supplier, unreliable reading, PO problem, changed payment details, weekly limit or cash reserve
BLOCK	Already paid, or already waiting for approval

Payments always go to the saved supplier UPI, never to the one on the bill.

Features
Bill upload (JPG, PNG or PDF)
Saved and bill UPI shown side by side on a mismatch, with the saved phone number
Owner register and login (hashed password, 8-hour token, lockout)
Owner approval and rejection
Payment rules screen with an auto-pay limit
Dashboard summary cards
Supplier and purchase order screens
Audit log with CSV export
Tech stack

React, Vite, Tailwind CSS, Node.js, Express, Multer, Zod, JWT, bcryptjs, Gemini API, local JSON storage.

Run it

Create server/.env:

GEMINI_API_KEY=your_key
JWT_SECRET=at_least_32_random_characters

Terminal 1:

bash
cd server
npm install
node reset.js
node index.js

Terminal 2:

bash
cd client
npm install
npm run dev

Open http://localhost:5173, create the owner account on the first run, then log in.

node reset.js erases the demo bills, suppliers you added and purchase orders you added. It keeps the audit log.

Tests

In server:

bash
node testpolicy.js
node testvalidate.js
node scenarios.js

scenarios.js checks the payment rules with seeded data. It does not measure how accurately Gemini reads bills.

After registering, with the server running, node reset.js then node test-race.js checks that the same bill uploaded twice at once is paid only once.

Limitations
Prototype only: all payments are simulated and all data is made up.
One owner account for one shop. To reset it, delete server/users.json.
Data is stored in local files, for a single running server.
Hindi and Marathi were tried on one typed sample bill each, not benchmarked.
Planned

MongoDB Atlas, separate accounts and data for each shop, Razorpay test mode, voice input, a Hindi and Marathi interface and deployment.