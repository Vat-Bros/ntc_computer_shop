# NTC Computer PC Shop

A lightweight, single-file bilingual (**Khmer** & **English**) static storefront and catalog for **NTC Computer PC Shop** in Phnom Penh, built with semantic HTML, responsive CSS, and vanilla JavaScript (`index.html`) with zero external build dependencies[cite: 1].

---

## Table of Contents

* [Overview](#overview)
* [Key Features](#key-features)
* [PC Build Presets](#pc-build-presets)
* [Accessories & Repair Catalog](#accessories--repair-catalog)
* [Store & Contact Details](#store--contact-details)
* [Repository Structure](#repository-structure)
* [Local Development](#local-development)
* [Free Hosting with GitHub Pages](#free-hosting-with-github-pages)
* [Pre-Launch Customization Checklist](#pre-launch-customization-checklist)

---

## Overview

`index.html` presents pre-configured desktop PC packages, browsable accessories and repair services, shop guarantees, and direct contact options for customers in Cambodia[cite: 1]. All UI labels, descriptions, and catalog strings are stored in-page and dynamically switch between Khmer (`km`) and English (`en`)[cite: 1].

---

## Key Features

* **Bilingual Switcher (`km` / `en`)**: Toggles the entire interface and persists the selected language in `localStorage`, using `Sora` and `Noto Sans Khmer` webfonts[cite: 1].
* **Automatic & Manual Theme Support**: Adapts automatically to the visitor's system `prefers-color-scheme` (light or dark) and supports `[data-theme="light"]` and `[data-theme="dark"]` selectors[cite: 1].
* **Interactive PC Build Tabs**: Switch between **Office**, **Gaming**, and **Editing** tabs in the hero section to view component specs, integrated graphics handling, and total USD pricing[cite: 1].
* **Live Accessory Search & Filtered Views**: Search accessories and services in real time, inspect all items at once (`#all`), or open dedicated category views (`#cat-1` through `#cat-8`) with tier badges (`Basic`, `Popular`, `Premium`), specs, pricing, and warranty labels[cite: 1].
* **Direct Customer Channels**: Includes quick-action links for phone calls, Telegram, and Facebook, alongside store policies and payment options[cite: 1].

---

## PC Build Presets

| Build Preset | Case & PSU | CPU | RAM | Storage | Graphics | Total (USD) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Office** (`office`) | Mid-tower, PSU 450W | Intel Core i3-12100 | 8GB DDR4 | 256GB SSD | Integrated (`@`) | **$260** |
| **Gaming** (`gaming`) | RGB mid-tower, PSU 650W | AMD Ryzen 5 5600 | 16GB DDR4 | 512GB NVMe SSD | RTX 4060 8GB | **$720** |
| **Editing** (`editing`) | Airflow tower, PSU 750W | Intel Core i7-13700 | 32GB DDR5 | 1TB NVMe SSD | RTX 4060 Ti 8GB | **$1,150** |

---

## Accessories & Repair Catalog

The catalog includes 8 categories (`#cat-1` to `#cat-8`), each with 3 tier options (`Basic`, `Popular`, `Premium`) and starting prices in `index.html`[cite: 1]:

1. **Keyboards (`#cat-1`, from $8)** — Logitech K120 ($8), Rapoo 8000 Combo ($22), Redragon K552 ($35)[cite: 1].
2. **Mouse (`#cat-2`, from $4)** — Logitech B100 ($4), Logitech M185 ($11), Redragon M601 ($16)[cite: 1].
3. **Monitors (`#cat-3`, from $90)** — 22" 75Hz FHD ($90), 24" 144Hz FHD ($160), 27" 165Hz QHD ($260)[cite: 1].
4. **Headsets (`#cat-4`, from $10)** — Havit H2002D ($10), Redragon H510 Zeus ($32), Logitech H390 ($30)[cite: 1].
5. **SSD and RAM (`#cat-5`, from $20)** — Kingston 8GB DDR4 ($20), Kingston NV2 512GB ($38), Samsung 1TB SATA ($75)[cite: 1].
6. **Cables and hubs (`#cat-6`, from $2)** — HDMI 1.8m ($2), USB 3.0 Hub 4 ports ($6), LAN Cat6 5m ($3)[cite: 1].
7. **UPS and power (`#cat-7`, from $45)** — UPS 650VA ($45), UPS 1000VA ($75), UPS 1500VA ($130)[cite: 1].
8. **Repair service (`#cat-8`, from $5)** — Cleaning ($5), Windows ($8), Upgrade ($5)[cite: 1].

---

## Store & Contact Details

* **Shop Policies**: Stress-tested PCs before payment, up to 12-month warranty on PCs/main parts (30-day work guarantee on repair/service items), and honest budget recommendations[cite: 1].
* **Hours**: Every day, 8:00 AM to 7:00 PM[cite: 1].
* **Payment Methods**: Cash, ABA, Wing, KHQR[cite: 1].
* **Placeholder Contact Info in Code**: Address (`No. 000, Street 000, Phnom Penh`), phone links (`+85512313244` / `+85512345678`), Telegram (`ntc_computer` / `yourshop`), and Facebook (`yourshop`)[cite: 1].

---

## Repository Structure

```text
ntc_computer_shop/
├── index.html      # Complete single-file application (HTML, CSS, JS, i18n, catalog data)
└── README.md       # Project documentation
