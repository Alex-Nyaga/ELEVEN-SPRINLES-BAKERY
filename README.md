# ELEVEN SPRINLES BAKERY

A finance and operations manager for a sole-proprietor bakery.

**Prepared for:** Judy Nzoa — IITA, Nairobi
**Date:** December 2025
**Purpose:** To manage her bakery business finances — ingredients, baking, sales, costs and profit — from a phone, tablet or laptop.

---

## What it does

Eleven Sprinkles Bakery keeps the whole business in one place:

- **Home** — today's sales, profit, units baked, and what needs buying.
- **Bake** — record what was baked; ingredients are deducted from stock automatically using each product's recipe.
- **Sell** — record sales and see the profit on each sale (selling price vs. ingredient cost).
- **Products & Recipes** — menu items with selling price and the ingredients used per unit.
- **Recipe Book** — save named cake recipes with photos or documents (Word / PDF / image) and read or download them anytime.
- **Ingredients** — what you buy, at what cost and quantity; stock levels with a "75% used up" alert and a shopping list.
- **Operating Cost** — rent, salaries, electricity, water, gas, marketing, etc.
- **Finance** — the big picture (total income, total expenses, net profit) with the activities behind them, a daily income/expense/profit graph, buying activity, and PDF / CSV export with date filters.
- **Settings** — bakery details and owner name.

Everything is interconnected: any change to money (a sale, a purchase, a cost) updates Finance and the Home totals immediately.

## Design

- Warm, modern, responsive layout that works on phone, tablet and laptop.
- Yellow + blue palette on a clean white background.
- Accessible dialogs and a slide-out menu on smaller screens.
- Light and dark themes.

## Tech stack

- **React 18** + **Vite**
- **React Router**
- **Chart.js** for graphs
- **jsPDF** for PDF reports
- Data is stored locally in the browser (`localStorage`) and structured so it can be connected to **Supabase** for cloud sync and login later.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (e.g. http://localhost:5174/).

To build for production:

```bash
npm run build
```

## Demo accounts

- Owner — `owner` / `sprinkles`
- Staff — `staff` / `bake123`

The app opens with two years of sample data so every screen and report can be explored.

---

Built with care for Judy Nzoa's bakery at IITA, Nairobi.