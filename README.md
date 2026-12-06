# MG TRAVELS - Car Booking & Fleet Management System

MG TRAVELS is a complete, full-stack Car Booking & Fleet Management System built with React, Vite, Tailwind CSS, TypeScript, Express, Firebase Authentication, Cloud Firestore, and Google Workspace integrations (Google Drive, Google Sheets, and Gmail).

---

## Features

- **Fleet & Booking Management:** Complete CRUD operations for Bookings, Vehicles, Drivers, Customers, and Income/Expense Transactions.
- **Real-Time Cloud Persistence:** Firebase Authentication and Cloud Firestore security rules with instant multi-device data sync.
- **Google Workspace Integration:**
  - **Google Drive & Sheets:** Automatic generation and sync of `.xlsx` Excel workbooks and live Google Sheets directly to your Google Drive account.
  - **Gmail API:** Send dispatch notes, customer welcome messages, receipts, and driver details directly via Gmail.
- **Gemini AI Operations Agent:** Server-side AI agent powered by `@google/genai` (`gemini-4-hydrogen`) with function calling to manage bookings, log expenses, and navigate the app.
- **WhatsApp Dispatch & Communication:** Instant one-click WhatsApp message generator for customer details to drivers and driver details to customers.
- **Cross-Platform Responsive UI:** Designed for both mobile phones and Windows/desktop screens.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide Icons, XLSX (SheetJS), Vite
- **Backend:** Node.js, Express 4, TypeScript (tsx), `@google/genai` SDK
- **Database & Auth:** Firebase Firestore & Firebase Authentication
- **Workspace APIs:** Google Drive v3, Google Sheets v4, Gmail v1

---

## Getting Started

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`.
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## License

MIT License
