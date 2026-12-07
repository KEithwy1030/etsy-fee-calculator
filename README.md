# Etsy Fee Calculator

> A free tool for Etsy sellers. Enter a price and shipping, see every Etsy fee line by line, and find out exactly how much you keep on each sale.

- URL: https://etsy-fee-calculator.vercel.app/
- No signup, no database, no tracking. One static `index.html` with inline CSS and JavaScript.

## What it calculates

| Fee | Rate (US, checked 2026-12-07) |
|---|---|
| Listing fee | $0.20 per item |
| Transaction fee | 6.5% of item price + shipping charged |
| Payment processing | 3% + $0.25 per order |
| Offsite Ads | 15% (shop under $10,000 / 365 days) or 12% (shop at $10,000+), only on attributed orders, capped at $100 per order |

Outputs: what you keep, total fees, net profit (after your item cost and carrier shipping cost), profit margin, Etsy fees as % of the sale, and your break-even price.

## Worked checks

- $30 item, no shipping charged, no ads: fees $1.95 + $0.20 + $1.15 = $3.30, you keep **$26.70**.
- $50 item, 12% Offsite Ads: fees $3.25 + $0.20 + $1.75 + $6.00 = $11.20, you keep **$38.80**.

## Maintenance

- Fee rates re-checked monthly against Etsy's Fees & Payments Policy and Offsite Ads help page. Changes go in the fee change log on the page.
- Not affiliated with or endorsed by Etsy, Inc.
