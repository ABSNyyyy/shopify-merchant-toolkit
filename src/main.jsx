import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Search,
  Sparkles,
  Tags,
  Upload,
} from 'lucide-react';
import './styles.css';

const productColumns = {
  handle: ['Handle', 'handle'],
  title: ['Title', 'title'],
  body: ['Body (HTML)', 'Body', 'Description', 'body'],
  vendor: ['Vendor', 'vendor'],
  type: ['Type', 'Product Category', 'product_type'],
  tags: ['Tags', 'tags'],
  sku: ['Variant SKU', 'SKU', 'sku'],
  price: ['Variant Price', 'Price', 'price'],
  inventory: ['Variant Inventory Qty', 'Inventory', 'inventory_quantity'],
  imageAlt: ['Image Alt Text', 'Image Alt', 'alt'],
};

const orderColumns = {
  name: ['Name', 'Order', 'Order Name', 'name'],
  createdAt: ['Created at', 'Paid at', 'Date', 'created_at'],
  total: ['Total', 'Subtotal', 'Lineitem price', 'total'],
  quantity: ['Lineitem quantity', 'Quantity', 'quantity'],
  product: ['Lineitem name', 'Product', 'Title', 'product'],
  city: ['Billing City', 'Shipping City', 'City'],
  country: ['Billing Country', 'Shipping Country', 'Country'],
};

const stopWords = new Set([
  'and',
  'for',
  'the',
  'with',
  'from',
  'shopify',
  'product',
  'item',
  'new',
  'best',
  'sale',
  'free',
]);

function parseCsv(text) {
  const rows = [];
  let current = '';
  let row = [];
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(current);
      current = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(current);
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }

  row.push(current);
  if (row.some((cell) => cell.trim() !== '')) rows.push(row);
  if (rows.length === 0) return [];

  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1).map((values, index) => {
    const record = { __rowNumber: index + 2 };
    headers.forEach((header, columnIndex) => {
      record[header] = (values[columnIndex] ?? '').trim();
    });
    return record;
  });
}

function csvEscape(value) {
  const stringValue = String(value ?? '');
  return /[",\n\r]/.test(stringValue) ? `"${stringValue.replaceAll('"', '""')}"` : stringValue;
}

function toCsv(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]).filter((key) => !key.startsWith('__'));
  return [headers.join(','), ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(','))].join('\n');
}

function pick(row, candidates) {
  const direct = candidates.find((column) => row[column] !== undefined);
  if (direct) return row[direct];
  const lowerMap = Object.fromEntries(Object.keys(row).map((key) => [key.toLowerCase(), key]));
  const fuzzy = candidates.find((column) => lowerMap[column.toLowerCase()]);
  return fuzzy ? row[lowerMap[fuzzy.toLowerCase()]] : '';
}

function normalizeTag(tag) {
  return tag.trim().replace(/\s+/g, ' ').toLowerCase();
}

function splitTags(value) {
  return value
    .split(',')
    .map(normalizeTag)
    .filter(Boolean);
}

function downloadCsv(filename, rows) {
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function useCsvFile() {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');

  const loadFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setRows(parseCsv(await file.text()));
  };

  return { rows, fileName, loadFile };
}

function productIssues(rows) {
  const skuCounts = new Map();
  const handleCounts = new Map();
  const tagVariants = new Map();

  rows.forEach((row) => {
    const sku = pick(row, productColumns.sku);
    const handle = pick(row, productColumns.handle);
    if (sku) skuCounts.set(sku.toLowerCase(), (skuCounts.get(sku.toLowerCase()) ?? 0) + 1);
    if (handle) handleCounts.set(handle.toLowerCase(), (handleCounts.get(handle.toLowerCase()) ?? 0) + 1);
    splitTags(pick(row, productColumns.tags)).forEach((tag) => {
      const compact = tag.replace(/[-_\s]/g, '');
      const set = tagVariants.get(compact) ?? new Set();
      set.add(tag);
      tagVariants.set(compact, set);
    });
  });

  return rows.flatMap((row) => {
    const issues = [];
    const title = pick(row, productColumns.title);
    const handle = pick(row, productColumns.handle);
    const sku = pick(row, productColumns.sku);
    const price = Number(pick(row, productColumns.price));
    const inventory = Number(pick(row, productColumns.inventory));
    const alt = pick(row, productColumns.imageAlt);
    const tags = splitTags(pick(row, productColumns.tags));

    if (!title) issues.push('Missing title');
    if (!handle) issues.push('Missing handle');
    if (handle && handleCounts.get(handle.toLowerCase()) > 1) issues.push('Duplicate handle');
    if (!sku) issues.push('Missing SKU');
    if (sku && skuCounts.get(sku.toLowerCase()) > 1) issues.push('Duplicate SKU');
    if (!Number.isFinite(price) || price <= 0) issues.push('Invalid price');
    if (pick(row, productColumns.inventory) && (!Number.isInteger(inventory) || inventory < 0)) issues.push('Invalid inventory');
    if (!alt) issues.push('Missing image alt text');
    if (tags.length > 0 && tags.some((tag) => tagVariants.get(tag.replace(/[-_\s]/g, ''))?.size > 1)) issues.push('Tag naming variation');

    return issues.map((issue) => ({
      row: row.__rowNumber,
      product: title || handle || 'Untitled product',
      sku: sku || '-',
      issue,
    }));
  });
}

function cleanedProducts(rows) {
  return rows.map((row) => {
    const next = { ...row };
    const tagKey = Object.keys(row).find((key) => productColumns.tags.some((candidate) => candidate.toLowerCase() === key.toLowerCase()));
    if (tagKey) {
      next[tagKey] = [...new Set(splitTags(row[tagKey]))].sort().join(', ');
    }
    return next;
  });
}

function suggestTags(row) {
  const text = [
    pick(row, productColumns.title),
    pick(row, productColumns.body).replace(/<[^>]*>/g, ' '),
    pick(row, productColumns.vendor),
    pick(row, productColumns.type),
  ]
    .join(' ')
    .toLowerCase();

  const words = [...text.matchAll(/[a-z0-9][a-z0-9-]{2,}/g)]
    .map(([word]) => word.replace(/^-|-$/g, ''))
    .filter((word) => !stopWords.has(word) && !/^\d+$/.test(word));
  const counts = new Map();
  words.forEach((word) => counts.set(word, (counts.get(word) ?? 0) + 1));

  const existing = new Set(splitTags(pick(row, productColumns.tags)));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word]) => word)
    .filter((word) => !existing.has(word))
    .slice(0, 8);
}

function analyzeOrders(rows) {
  const revenueByMonth = new Map();
  const productSales = new Map();
  const regionSales = new Map();
  let revenue = 0;
  let quantity = 0;
  const orders = new Set();

  rows.forEach((row) => {
    const orderName = pick(row, orderColumns.name) || `row-${row.__rowNumber}`;
    const total = Number(String(pick(row, orderColumns.total)).replace(/[^0-9.-]/g, '')) || 0;
    const qty = Number(pick(row, orderColumns.quantity)) || 1;
    const product = pick(row, orderColumns.product) || 'Unknown product';
    const region = [pick(row, orderColumns.city), pick(row, orderColumns.country)].filter(Boolean).join(', ') || 'Unknown region';
    const createdAt = new Date(pick(row, orderColumns.createdAt));
    const month = Number.isNaN(createdAt.getTime()) ? 'Unknown month' : createdAt.toISOString().slice(0, 7);

    revenue += total;
    quantity += qty;
    orders.add(orderName);
    revenueByMonth.set(month, (revenueByMonth.get(month) ?? 0) + total);
    productSales.set(product, (productSales.get(product) ?? 0) + qty);
    regionSales.set(region, (regionSales.get(region) ?? 0) + total);
  });

  const top = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return {
    revenue,
    quantity,
    orderCount: orders.size,
    averageOrderValue: orders.size ? revenue / orders.size : 0,
    revenueByMonth: top(revenueByMonth),
    productSales: top(productSales),
    regionSales: top(regionSales),
  };
}

function FileInput({ label, description, onChange, fileName }) {
  return (
    <label className="dropzone">
      <Upload size={22} />
      <span>{label}</span>
      <small>{fileName || description}</small>
      <input type="file" accept=".csv,text/csv" onChange={onChange} />
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function ProductCleaner() {
  const { rows, fileName, loadFile } = useCsvFile();
  const issues = useMemo(() => productIssues(rows), [rows]);
  const cleanRows = useMemo(() => cleanedProducts(rows), [rows]);

  return (
    <section className="tool-panel">
      <div className="tool-heading">
        <div>
          <FileSpreadsheet size={20} />
          <h2>Product CSV Cleaner</h2>
        </div>
        <button disabled={!rows.length} onClick={() => downloadCsv('cleaned-shopify-products.csv', cleanRows)}>
          <Download size={17} />
          Clean CSV
        </button>
      </div>
      <FileInput label="Upload Shopify product CSV" description="Checks SKU, handle, price, inventory, tags, and alt text" onChange={loadFile} fileName={fileName} />
      <div className="summary-grid">
        <Stat label="Rows scanned" value={rows.length} />
        <Stat label="Issues found" value={issues.length} />
        <Stat label="Export status" value={rows.length ? 'Ready' : 'Waiting'} />
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Row</th>
              <th>Product</th>
              <th>SKU</th>
              <th>Issue</th>
            </tr>
          </thead>
          <tbody>
            {(issues.length ? issues : [{ row: '-', product: rows.length ? 'No issues detected' : 'Upload a CSV to begin', sku: '-', issue: rows.length ? 'Clean' : 'Waiting' }]).map((issue, index) => (
              <tr key={`${issue.row}-${issue.issue}-${index}`}>
                <td>{issue.row}</td>
                <td>{issue.product}</td>
                <td>{issue.sku}</td>
                <td>
                  <span className={issue.issue === 'Clean' ? 'pill ok' : 'pill warn'}>
                    {issue.issue === 'Clean' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                    {issue.issue}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function OrderDashboard() {
  const { rows, fileName, loadFile } = useCsvFile();
  const analytics = useMemo(() => analyzeOrders(rows), [rows]);
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  return (
    <section className="tool-panel">
      <div className="tool-heading">
        <div>
          <BarChart3 size={20} />
          <h2>Order Analytics</h2>
        </div>
      </div>
      <FileInput label="Upload Shopify order CSV" description="Summarizes revenue, AOV, products, and regions" onChange={loadFile} fileName={fileName} />
      <div className="summary-grid">
        <Stat label="Revenue" value={money.format(analytics.revenue)} />
        <Stat label="Orders" value={analytics.orderCount} />
        <Stat label="AOV" value={money.format(analytics.averageOrderValue)} />
        <Stat label="Units" value={analytics.quantity} />
      </div>
      <div className="analytics-grid">
        <Ranking title="Revenue by month" rows={analytics.revenueByMonth} formatter={(value) => money.format(value)} />
        <Ranking title="Top products" rows={analytics.productSales} formatter={(value) => `${value} units`} />
        <Ranking title="Top regions" rows={analytics.regionSales} formatter={(value) => money.format(value)} />
      </div>
    </section>
  );
}

function Ranking({ title, rows, formatter }) {
  const max = Math.max(...rows.map(([, value]) => value), 1);
  return (
    <div className="ranking">
      <h3>{title}</h3>
      {(rows.length ? rows : [['No data yet', 0]]).map(([label, value]) => (
        <div className="bar-row" key={label}>
          <span>{label}</span>
          <strong>{formatter(value)}</strong>
          <div className="bar-track">
            <div style={{ width: `${Math.max((value / max) * 100, value ? 8 : 0)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function TagAssistant() {
  const { rows, fileName, loadFile } = useCsvFile();
  const suggestions = useMemo(
    () =>
      rows.map((row) => ({
        row: row.__rowNumber,
        title: pick(row, productColumns.title) || pick(row, productColumns.handle) || 'Untitled product',
        existing: splitTags(pick(row, productColumns.tags)).join(', ') || '-',
        suggested: suggestTags(row).join(', ') || 'No suggestion',
      })),
    [rows],
  );

  return (
    <section className="tool-panel">
      <div className="tool-heading">
        <div>
          <Tags size={20} />
          <h2>Tag Suggestions</h2>
        </div>
        <button disabled={!suggestions.length} onClick={() => downloadCsv('shopify-tag-suggestions.csv', suggestions)}>
          <Download size={17} />
          Export
        </button>
      </div>
      <FileInput label="Upload product CSV" description="Suggests searchable tags from title, description, vendor, and type" onChange={loadFile} fileName={fileName} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Row</th>
              <th>Product</th>
              <th>Existing tags</th>
              <th>Suggested tags</th>
            </tr>
          </thead>
          <tbody>
            {(suggestions.length ? suggestions : [{ row: '-', title: 'Upload a CSV to begin', existing: '-', suggested: '-' }]).slice(0, 25).map((row) => (
              <tr key={`${row.row}-${row.title}`}>
                <td>{row.row}</td>
                <td>{row.title}</td>
                <td>{row.existing}</td>
                <td>{row.suggested}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function App() {
  const [tab, setTab] = useState('products');
  const tabs = [
    { id: 'products', label: 'Cleaner', icon: FileSpreadsheet },
    { id: 'orders', label: 'Analytics', icon: BarChart3 },
    { id: 'tags', label: 'Tags', icon: Tags },
  ];

  return (
    <main>
      <header className="app-header">
        <div>
          <div className="brand">
            <Sparkles size={22} />
            <span>Shopify Merchant Toolkit</span>
          </div>
          <h1>CSV tools for faster Shopify store operations</h1>
          <p>Clean product exports, inspect order data, and generate tag ideas locally in the browser.</p>
        </div>
        <div className="search-card">
          <Search size={19} />
          <span>No API keys. No uploads to a server. Ready for GitHub Pages.</span>
        </div>
      </header>

      <nav className="tabs" aria-label="Tool selector">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button className={tab === id ? 'active' : ''} key={id} onClick={() => setTab(id)}>
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {tab === 'products' && <ProductCleaner />}
      {tab === 'orders' && <OrderDashboard />}
      {tab === 'tags' && <TagAssistant />}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
