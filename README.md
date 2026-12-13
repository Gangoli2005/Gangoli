# Gangoli — Chinakampalle Gangoli Data Analyst Portfolio

A high-performance, single-page developer portfolio showcasing end-to-end data analytics projects, interactive 3-page Power BI dashboards, and technical competencies.

**Live site:** https://chinakampalle-gangoli-portfolio.vercel.app/

## Featured Projects

1. **Employee Performance Dashboard (3-Page Dashboard)** — Built with **Python, MySQL, Excel, and Power BI**. Analyzes 200 employee records across 4 departments and 4 cities, covering compensation KPIs (₹1.90 Cr total payroll, ₹95.8K avg / ₹68.8K median salary), performance ratings, experience bands, and 2015–2025 hiring trends.
2. **Restaurant Analysis Dashboard (3-Page Dashboard)** — Built with **Python, MySQL, Excel, and Power BI**. Analyzes 1,500 orders across Bengaluru, Chennai, Hyderabad, and Pune (₹5.41L revenue, ₹360.36 AOV), covering channel commissions (Swiggy, Zomato, Direct, Dine-in), delivery operations, menu profitability, and customer retention segments.

## Tech Stack

- **React 19** — Component-driven frontend library
- **Vite** — Fast modern build tooling
- **Tailwind CSS 4** — Modern utility-first styling
- **Framer Motion** — Physics-based fluid interactions and page animations
- **AOS (Animate On Scroll)** — Scroll-triggered element reveals
- **EmailJS** — Client-side direct contact form submissions
- **WebGL** — Hardware-accelerated fluid simulation canvas

## Run Locally

Clone the repository and install dependencies:

```bash
git clone https://github.com/Gangoli2005/Gangoli.git
cd Gangoli
npm install
```

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Environment Variables

To enable the direct contact form via EmailJS, create a `.env.local` file in the project root:

```env
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

*(If these variables are omitted, the contact form automatically falls back to opening the visitor's default email client via mailto.)*

## Credits

Built during the placement training program at [TAP Academy](https://thetapacademy.com/) (full-stack development, AI and augmented reality training).
