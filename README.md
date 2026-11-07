# AiFinCopilot 🚀

> An enterprise-grade, full-stack MERN financial intelligence platform engineered with real-time caching, multi-modal AI integration, and robust state management for automated expense tracking and deep financial analytics.

---

## 🛠️ Tech Stack & Architecture

* **Frontend:** React.js, Custom Hooks (`useFetch`), Higher-Order Components (`withLoader`), Tailwind CSS
* **Backend:** Node.js, Express.js, RESTful API Architecture, Process Isolation
* **Database & Caching:** MongoDB (Mongoose Indexing), Redis (Memurai) for sub-millisecond query caching
* **AI & Media Engine:** Google Gemini API (Multi-modal parsing), Cloudinary (Secure receipt storage & streaming media handling)
* **Security & Auth:** JWT, CORS security protocols, environment variable encapsulation via `.env` & `.gitignore`

---

## 💎 Killer Features & Technical Highlights

* **🧠 Multi-Modal AI Expense Parsing**
  * Powered by the **Gemini API**, allowing users to upload receipt images (via Cloudinary) or input natural voice commands. 
  * Instantly extracts metadata (merchant, amount, category, date) with high structural precision, bypassing manual data entry.
* **⚡ High-Speed Redis Caching Layer**
  * Integrated **Redis (Memurai)** to cache frequent financial reports and dashboard queries.
  * Drastically reduces database load and cuts API response latency down to milliseconds.
* **🛡️ Secure Backend & Modular Controller Structure**
  * Clean separation of concerns with dedicated controllers (`authController.js`, `expenseController.js`) and robust error-handling middleware.
  * Strictly secured credentials with zero-leakage `.gitignore` and secure environment mapping.
* **⚛️ Advanced Frontend Design Patterns**
  * Built using modular custom hooks (like `useFetch`) to handle asynchronous network requests efficiently.
  * Utilizes React Fragments and custom HOCs (`withLoader`) for seamless loading states across test suites and complex analytics dashboards.

---

## 📂 Project Structure

```text
AiFinCopilot/
│
├── Backend/
│   ├── controllers/    # Business logic (auth, expenses)
│   ├── models/         # Mongoose schemas & database indexing
│   ├── routes/         # API endpoint routing
│   ├── redis/          # Redis connection & caching logic
│   └── server.js       # Entry point & DB initialization
│
└── Frontend/
    ├── src/
    │   ├── components/ # Reusable UI components & HOCs (`withLoader`)
    │   ├── hooks/      # Custom React hooks (`useFetch`)
    │   └── pages/      # Dashboard, Analytics, UpgradePlan, etc.
    └── README.md
