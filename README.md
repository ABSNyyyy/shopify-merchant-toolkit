# Shopify Merchant Toolkit

A browser-based CSV toolkit for Shopify merchants and operators. It helps clean product exports, analyze order exports, and generate product tag ideas without connecting to the Shopify Admin API.

The app runs entirely in the browser. CSV files are parsed locally, so there are no API keys, server uploads, or private store credentials required.

## What It Does

Shopify Merchant Toolkit combines three practical tools in one small app:

1. Product CSV Cleaner
2. Order Analytics Dashboard
3. Product Tag Suggestion Assistant

It is designed for quick operational checks before importing, updating, or reviewing Shopify store data.

## Features

### Product CSV Cleaner

Upload a Shopify product CSV and scan for common catalog issues:

- Missing product titles
- Missing handles
- Duplicate handles
- Missing SKUs
- Duplicate SKUs
- Invalid prices
- Invalid inventory values
- Missing image alt text
- Tag naming variations

You can also export a cleaned CSV where tags are normalized, deduplicated, and sorted.

### Order Analytics

Upload a Shopify order CSV and get a lightweight performance summary:

- Total revenue
- Order count
- Average order value
- Units sold
- Revenue by month
- Top products
- Top regions

This is useful for quickly reviewing exported order data without opening a spreadsheet.

### Tag Suggestions

Upload a product CSV and generate tag ideas from:

- Product title
- Product description
- Vendor
- Product type/category

Suggested tags can be exported as a CSV for review before adding them to Shopify.

## Why This Project

Shopify merchants often work with CSV exports when cleaning catalogs, reviewing sales, or preparing bulk updates. This project focuses on small, useful workflows that can be handled without a backend:

- No Shopify app installation
- No Admin API token
- No database
- No file upload to a server
- Works with standard Shopify CSV exports

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- Lucide React icons

## Getting Started

### Requirements

- Node.js 18 or newer
- npm

### Install

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
```

The production build is generated in `dist/`.

## Project Structure

```text
.
├── index.html
├── package.json
├── src
│   ├── main.jsx
│   └── styles.css
└── README.md
```

## CSV Notes

The app accepts standard Shopify product and order CSV exports. It recognizes common Shopify column names such as:

### Product CSV Columns

- `Handle`
- `Title`
- `Body (HTML)`
- `Vendor`
- `Type`
- `Product Category`
- `Tags`
- `Variant SKU`
- `Variant Price`
- `Variant Inventory Qty`
- `Image Alt Text`

### Order CSV Columns

- `Name`
- `Created at`
- `Paid at`
- `Total`
- `Subtotal`
- `Lineitem quantity`
- `Lineitem name`
- `Billing City`
- `Billing Country`
- `Shipping City`
- `Shipping Country`

Some alternate column names are also supported for convenience.

## Example Workflow

1. Export products or orders from Shopify.
2. Open Shopify Merchant Toolkit.
3. Upload the CSV in the matching tool.
4. Review the detected issues, analytics, or suggested tags.
5. Export the cleaned CSV or suggestions when needed.

## Deployment

This app is a static Vite project and can be deployed to:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- Any static hosting provider

For GitHub Pages, build the app with:

```bash
npm run build
```

Then deploy the `dist/` directory.

## Privacy

CSV files are processed locally in your browser. The app does not send uploaded files to a server.

## Limitations

- This is not a full Shopify Admin app.
- It does not write changes directly to Shopify.
- CSV results should be reviewed before importing them back into a store.
- Analytics are based only on the uploaded CSV data.

## Roadmap Ideas

- Add downloadable issue reports for the product cleaner
- Add configurable validation rules
- Add support for more currencies in the order dashboard
- Add sample CSV files for demos
- Add GitHub Pages deployment workflow

## License

MIT License. See [LICENSE](LICENSE).
