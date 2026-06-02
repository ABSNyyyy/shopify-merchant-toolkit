# Shopify Merchant Toolkit

A browser-based toolkit for Shopify operators who need quick checks on exported CSV files. It runs locally in the browser, so there are no API keys, server uploads, or private store credentials required.

## Features

- Product CSV Cleaner: flags missing titles, handles, SKUs, invalid prices, invalid inventory values, duplicate SKUs/handles, missing image alt text, and tag naming variations.
- Order Analytics: summarizes Shopify order CSV exports by revenue, order count, average order value, units sold, monthly revenue, top products, and top regions.
- Tag Suggestions: suggests searchable product tags from title, description, vendor, and product type, then exports the suggestions as CSV.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
```

The production build is generated in `dist/`.

## CSV Notes

The app accepts standard Shopify product and order CSV exports. It recognizes common Shopify column names such as `Title`, `Handle`, `Variant SKU`, `Variant Price`, `Variant Inventory Qty`, `Tags`, `Image Alt Text`, `Created at`, `Total`, `Lineitem quantity`, and `Lineitem name`.

## Suggested Repository Name

`shopify-merchant-toolkit`
