# Product Browser

A backend-focused project that lets you browse ~200,000 products with fast, stable pagination.

## Live Demo
https://product-catalog-n907.onrender.com

## Features
- Browse 200,000 products sorted newest first
- Filter by category
- Search by product name
- Cursor-based pagination — stable even when new products are added mid-browse
- Bonus UI to browse the catalog

## Tech Stack
- **Backend:** Node.js + Express
- **Database:** PostgreSQL (Neon)
- **Frontend:** Vanilla HTML/CSS/JS

## Why Cursor-based Pagination?
Standard `OFFSET` pagination breaks when new data is inserted — rows shift and you see duplicates or miss items. Cursor-based pagination uses the last seen `(created_at, id)` as a pointer, so new inserts never affect your current position.

## Run Locally

1. Clone the repo
```bash
   git clone https://github.com/YOUR_USERNAME/product-browser.git
   cd product-browser
```

2. Install dependencies
```bash
   npm install
```

3. Create `.env` file
