// ============================================================
// portfolioData.js — Portfolio Data Configuration
// Contains all data, personal information, skills, and projects
// ============================================================

export const personalInfo = {
  name: "CHINAKAMPALLE GANGOLI",
  firstName: "CHINAKAMPALLE GANGOLI",
  brandName: "CHINAKAMPALLE GANGOLI", // shown in the preloader, navbar and footer
  title: "DATA ANALYST",
  location: "Banglore",
  phone: "6303821230",
  emails: {
    primary: "gangoli200511@gmail.com",
    secondary: "",
  },
  summary: "I am a Data Analyst where I can perform operations on data to extract actionable insights and drive business value.",
  resumeUrl: "/resume.pdf",
};

// TAP Academy — the academy you trained with. Used in the footer credit.
export const academy = {
  name: "TAP Academy",
  url: "https://thetapacademy.com/",
};

export const socialLinks = {
  github: "https://github.com/Gangoli2005",
  linkedin: "https://www.linkedin.com/in/chinakampalle-gangoli-273314314/",
  instagram: "",
};

export const heroContent = {
  greeting: "Hi, I'm CHINAKAMPALLE GANGOLI",
  titleHighlight: "DATA ANALYST",
  subtitle: "Transforming complex datasets into actionable business insights with SQL, Python, Power BI, and Tableau.",
  ctaPrimary: { text: "View My Work", href: "#projects" },
  ctaSecondary: {
    text: "Contact Me",
    href: "mailto:gangoli200511@gmail.com?subject=Hiring Inquiry – Portfolio&body=Hello,%0D%0A%0D%0AI came across your portfolio and would like to discuss an opportunity with you.%0D%0A%0D%0ABest Regards,",
  },
  ctaResume: { text: "Download Resume", href: "/resume.pdf" },
};

export const aboutContent = {
  heading: "Hello!",
  // HTML is allowed here (it is rendered with dangerouslySetInnerHTML)
  bio: `Hi, my name is <span class="text-black text-xl font-black mx-1 tracking-wide uppercase">CHINAKAMPALLE GANGOLI</span>, an aspiring Data Analyst based in Banglore. I became a data analyst to get a job in a good company with a good position, sharpening my skills through the placement training program at TAP Academy.`,
  techStack: ["Python", "MySQL", "Pandas", "NumPy", "Power BI", "Tableau"],
};

export const skillsContent = {
  badge: "My Process",
  heading: "Here's how I turn ideas into real-world products",
  description: "A structured, end-to-end analytical approach to solve data-driven challenges.",
  cards: [
    { number: "01", title: "Research", text: "Identify key business questions, data sources, and analytical metrics." },
    { number: "02", title: "Design", text: "Structure relational schemas, clean raw inputs, and plan visual dashboard layouts." },
    { number: "03", title: "Develop", text: "Process datasets with Python, query with SQL, and craft rich visual charts." },
    { number: "04", title: "Deploy", text: "Deliver intuitive dashboards and clear reports that empower data-backed decisions." },
  ],
  endText: "Ready to ship!",
};

export const technicalSkills = {
  categories: [
    {
      title: "Programming",
      skills: [{ name: "Python" }],
    },
    {
      title: "Databases",
      skills: [{ name: "MySQL" }, { name: "SQL" }],
    },
    {
      title: "External Libraries",
      skills: [{ name: "Pandas" }, { name: "NumPy" }],
    },
    {
      title: "Data Visualization",
      skills: [{ name: "Matplotlib" }, { name: "Seaborn" }, { name: "Power BI" }, { name: "Tableau" }],
    },
  ],
};

export const leadershipList = [
  {
    title: "PEC ACM Student Chapter",
    description: "Organized technical events, workshops, and student activities as chairperson to promote computer science education and community engagement.",
    role: "Chairperson",
    badge: "Leadership",
  },
];

export const internshipsList = [];

export const softSkillsList = [
  { name: "Team Collaboration", icon: "🤝", desc: "Collaborating with cross-functional team members to align data solutions with user needs." },
  { name: "Problem Solving", icon: "🧩", desc: "Breaking down complex data challenges into structured, actionable problem-solving workflows." },
  { name: "Communication", icon: "💬", desc: "Articulating technical data findings into clear, impactful visual stories for decision makers." },
  { name: "Leadership", icon: "🎯", desc: "Leading student initiatives, organizing technical events, and guiding teams toward shared goals." },
];

import {
  EMP_DEPARTMENTS,
  EMP_CITIES,
  EMP_EDUCATIONS,
  EMP_RATINGS,
  EMP_WEEKDAYS,
  EMPLOYEE_RECORDS,
} from "./employeePerformanceData";
import {
  REST_CITIES,
  REST_CATEGORIES,
  REST_FOOD_ITEMS,
  REST_CHANNELS,
  REST_STATUSES,
  REST_CUSTOMER_TYPES,
  RESTAURANT_ORDERS,
} from "./restaurantAnalysisData";
import {
  SALES_REGIONS,
  SALES_CITIES,
  SALES_SEGMENTS,
  SALES_CATEGORIES,
  SALES_PRODUCTS,
  SALES_PAYMENT_MODES,
  SALES_PAYMENT_STATUSES,
  INDIA_SALES_RECORDS,
} from "./indiaSalesData";

export const employeeDashboardDataset = {
  departments: EMP_DEPARTMENTS,
  cities: EMP_CITIES,
  educations: EMP_EDUCATIONS,
  ratings: EMP_RATINGS,
  weekdays: EMP_WEEKDAYS,
  records: EMPLOYEE_RECORDS,
};

export const restaurantDashboardDataset = {
  cities: REST_CITIES,
  categories: REST_CATEGORIES,
  foodItems: REST_FOOD_ITEMS,
  channels: REST_CHANNELS,
  statuses: REST_STATUSES,
  customerTypes: REST_CUSTOMER_TYPES,
  orders: RESTAURANT_ORDERS,
};

export const indiaSalesDashboardDataset = {
  regions: SALES_REGIONS,
  cities: SALES_CITIES,
  segments: SALES_SEGMENTS,
  categories: SALES_CATEGORIES,
  products: SALES_PRODUCTS,
  paymentModes: SALES_PAYMENT_MODES,
  paymentStatuses: SALES_PAYMENT_STATUSES,
  records: INDIA_SALES_RECORDS,
};

export const projects = [
  {
    id: "employee-performance-dashboard",
    number: "01",
    badge: "🚀 Flagship Project · 3-Page Dashboard",
    title: "Employee Performance Dashboard",
    description:
      "End-to-end HR & workforce analytics pipeline covering 200 employees across 4 departments (Sales, Tech, HR, Marketing) and 4 cities (Chennai, Bangalore, Hyderabad, Pune). Cleaned missing values and outliers with Python and MySQL, modeled KPI summaries in Excel (₹1.90 Cr payroll, ₹95.8K avg / ₹68.8K median salary, 7.8 yrs avg experience), and built an interactive 3-page Power BI dashboard.",
    techTags: ["Python", "MySQL", "Excel", "Power BI", "HR Analytics"],
    links: { github: "https://github.com/Gangoli2005/Gangoli", demo: "" },
    dashboardType: "employee",
    powerbiPages: [
      {
        id: "emp-page-1",
        buttonLabel: "Page 1 · Workforce & Salary",
        title: "Page 1 — Workforce & Salary Overview",
        subtitle: "Headcount, Payroll Distribution by Department, City & Education",
      },
      {
        id: "emp-page-2",
        buttonLabel: "Page 2 · Performance & Talent",
        title: "Page 2 — Performance Ratings & Talent Mix",
        subtitle: "Rating Distribution, Experience Bands, Department & Education Matrices",
      },
      {
        id: "emp-page-3",
        buttonLabel: "Page 3 · Hiring Trends & Explorer",
        title: "Page 3 — Hiring Trends & Employee Explorer",
        subtitle: "2015–2025 Hiring Velocity, Weekday Patterns & Filterable Employee Table",
      },
    ],
    hasLivePowerBI: true,
    isFlagship: true,
  },
  {
    id: "restaurant-analysis-dashboard",
    number: "02",
    badge: "📊 Featured Project · 3-Page Dashboard",
    title: "Restaurant Analysis Dashboard",
    description:
      "Full-stack sales, channel commission, and menu profitability analysis of 1,500 food orders (Jan 2025 – Jun 2026) across Bengaluru, Chennai, Hyderabad, and Pune. Processed raw transactional logs in Python and MySQL, validated financial pivots in Excel (₹5.41L revenue, ₹360.36 AOV, ₹1.05L platform commission, 95% delivery rate), and designed a 3-page Power BI report.",
    techTags: ["Python", "MySQL", "Excel", "Power BI", "Sales Analytics"],
    links: { github: "https://github.com/Gangoli2005/Resturent_analysis_excel_report", demo: "" },
    dashboardType: "restaurant",
    powerbiPages: [
      {
        id: "rest-page-1",
        buttonLabel: "Page 1 · Revenue & Cities",
        title: "Page 1 — Revenue, Cities & Category Overview",
        subtitle: "Executive KPIs, City & Category Sales, Channel Mix & 18-Month Trend",
      },
      {
        id: "rest-page-2",
        buttonLabel: "Page 2 · Channels & Operations",
        title: "Page 2 — Ordering Channels, Commissions & Delivery Ops",
        subtitle: "Swiggy/Zomato Commissions, Delivery Times, Order Status & Cost Structure",
      },
      {
        id: "rest-page-3",
        buttonLabel: "Page 3 · Menu & Customers",
        title: "Page 3 — Menu Performance & Customer Insights",
        subtitle: "Top Dishes, Customer Retention Segments, Ratings Mix & Item Profitability",
      },
    ],
    hasLivePowerBI: true,
    isFlagship: true,
  },
  {
    id: "india-sales-performance-dashboard",
    number: "03",
    badge: "📈 Featured Project · 2-Page Dashboard",
    title: "India Sales Performance Dashboard",
    description:
      "National B2B & consumer sales analytics across 1,200 orders (Jan 2025 – Dec 2026) spanning 24 Indian cities, 4 regions (North, West, South, East), 4 customer segments, and 4 product categories. Modeled summary pivot tables in Excel (₹60.03 Cr net revenue, ₹28.63 Cr profit, 47.69% profit margin, 7,252 units sold) and designed an interactive 2-page Power BI executive & profitability report.",
    techTags: ["Excel", "Power BI", "DAX", "Pivot Tables", "Sales Analytics"],
    links: { github: "", demo: "" },
    dashboardType: "indiaSales",
    powerbiPages: [
      {
        id: "sales-page-1",
        buttonLabel: "Page 1 · Executive Overview",
        title: "Page 1 — Executive Overview",
        subtitle: "Orders, Units Sold, Net Revenue, City/Region/Category & Segment Mix, 2025 vs 2026 Trend",
      },
      {
        id: "sales-page-2",
        buttonLabel: "Page 2 · Profitability Investigation",
        title: "Page 2 — Profitability Investigation",
        subtitle: "Profit by City & Category, Regional Margin %, and Monthly Orders vs Profit Combo",
      },
    ],
    hasLivePowerBI: true,
    isFlagship: true,
  },
];

// Used only by the optional Certificates component
export const certificates = {
  featured: [],
  viewAllUrl: "https://www.linkedin.com/in/chinakampalle-gangoli-273314314/",
};

export const education = {
  degree: "B.E Computer Science",
  institution: "Prathyusha Engineering College",
  cgpa: "",
  graduation: "",
  twelfth: "",
  tenth: "",
};

export const footerContent = {
  taglines: ["DATA ANALYST", "Python · MySQL · Power BI · Tableau", "Transforming Data into Decisions"],
  credential: "B.E Computer Science",
  copyright: `© ${new Date().getFullYear()} CHINAKAMPALLE GANGOLI | Built with React`,
};

// EmailJS — read from .env.local (variables must start with VITE_)
export const emailjsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || "YOUR_EMAILJS_SERVICE_ID",
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "YOUR_EMAILJS_TEMPLATE_ID",
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "YOUR_EMAILJS_PUBLIC_KEY",
};
