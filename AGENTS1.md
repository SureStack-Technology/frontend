# Project Rules & Agent Instructions

## 🚀 Project Overview
* **Core Stack:** React (Vite / Create React App), JavaScript (ES6+)
* **Routing:** React Router v6
* **Styling:** Tailwind CSS (Utility-first)
* **Goal:** A clean, maintainable admin/dashboard application using standard JavaScript.

## 🛠️ Build & Development Commands
* **Install Dependencies:** `npm install`
* **Development Server:** `npm run dev` (or `npm start`)
* **Production Build:** `npm run build`
* **Linting / Formatting:** `npm run lint`

## 📐 React, Router & Tailwind Standards
* **Component Architecture:** Write modern functional components using React hooks (`useState`, `useEffect`, `useContext`). Do not use class components.
* **Routing Patterns:** 
  * Use standard React Router elements (`<Routes>`, `<Route>`, `<Link>`, `<Outlet>`).
  * Always use the `useNavigate` hook for programmatic navigation.
  * Secure pages using protective route wrappers (e.g., `<ProtectedRoute>`) to evaluate user authentication and roles.
* **File Structure Rules:**
  * Layout/Shell structures: `/src/layouts/` (e.g., `AdminLayout.jsx`).
  * Application views/pages: `/src/pages/` (e.g., `UserMaintenance.jsx`).
  * Reusable components: `/src/components/` (e.g., `UserTable.jsx`, `Modal.jsx`).
  * API / Fetching logic: `/src/services/` or `/src/hooks/`.
* **Tailwind Guidelines:** 
  * Rely entirely on Tailwind classes for layouts, spacing, and styling. No inline `style={{}}` attributes.
  * Design with scannability in mind: use semantic background colors (e.g., `bg-green-100 text-green-800` for active statuses, `bg-red-100 text-red-800` for suspended statuses).
  * Build responsive elements utilizing standard flexbox (`flex`, `flex-col`) and grid systems.

## 🔒 Security & RBAC Guardrails
* **Role Checking:** When generating the User Maintenance features, ensure the code reads the authenticated user's profile and validates that `role === 'sysadmin'`.
* **State Management:** Keep state local to forms where possible. Clear sensitive fields (like temporary passwords) from component states upon layout unmounting.
* **Route Protection:** Throw an implicit redirect back to a `/unauthorized` or `/login` path if an unprivileged user attempts to open an administrative view.

## 📝 Workspace & Git Conventions
* **Fuzzy Parsing:** Ignore compiled directories listed in `.gitignore` (`node_modules`, `dist`, `build`).
* **Code Style:** Keep JavaScript clean, readable, and properly documented with JSDoc if a function contains complex administrative logic.
