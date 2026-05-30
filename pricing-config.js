/**
 * AI Website Cost Calculator - Pricing and Heuristics Configuration
 */

const PRICING_CONFIG = {
  // Section 1: Basic Information Presets
  purposes: {
    portfolio: { name: "Portfolio Website", baseCost: 500, devHours: 20, complexityWeight: 5 },
    blog: { name: "Blog or Publishing", baseCost: 750, devHours: 30, complexityWeight: 8 },
    business: { name: "Corporate / Business Website", baseCost: 1200, devHours: 45, complexityWeight: 12 },
    saas: { name: "SaaS Application Portal", baseCost: 3000, devHours: 120, complexityWeight: 25 },
    ecommerce: { name: "E-commerce Store", baseCost: 2500, devHours: 90, complexityWeight: 20 },
    educational: { name: "Educational Platform / LMS", baseCost: 2800, devHours: 110, complexityWeight: 22 },
    healthcare: { name: "Healthcare / Clinic Website", baseCost: 2000, devHours: 80, complexityWeight: 18 },
    realestate: { name: "Real Estate Portal", baseCost: 2400, devHours: 95, complexityWeight: 20 },
    finance: { name: "Financial / Banking Portal", baseCost: 3500, devHours: 140, complexityWeight: 28 },
    socialnetwork: { name: "Social Network / Community", baseCost: 4000, devHours: 160, complexityWeight: 30 },
    marketplace: { name: "Multi-vendor Marketplace", baseCost: 4500, devHours: 180, complexityWeight: 35 },
    jobportal: { name: "Job Portal / Board", baseCost: 2500, devHours: 100, complexityWeight: 20 },
    streaming: { name: "Streaming Platform", baseCost: 5000, devHours: 200, complexityWeight: 40 }
  },

  countries: {
    us: { name: "United States / Canada", rate: 120, currency: "USD", symbol: "$" },
    uk: { name: "United Kingdom", rate: 100, currency: "GBP", symbol: "£" },
    eu: { name: "Western Europe", rate: 90, currency: "EUR", symbol: "€" },
    ee: { name: "Eastern Europe", rate: 60, currency: "USD", symbol: "$" },
    in: { name: "India / South Asia", rate: 35, currency: "USD", symbol: "$" },
    au: { name: "Australia / NZ", rate: 110, currency: "AUD", symbol: "A$" },
    latam: { name: "Latin America", rate: 50, currency: "USD", symbol: "$" },
    other: { name: "Rest of the World", rate: 55, currency: "USD", symbol: "$" }
  },

  // Section 2: Website Size Multipliers (Pages)
  sizes: {
    "1-5": { label: "1-5 Pages", multiplier: 1.0, complexityWeight: 2 },
    "5-10": { label: "5-10 Pages", multiplier: 1.25, complexityWeight: 5 },
    "10-25": { label: "10-25 Pages", multiplier: 1.55, complexityWeight: 10 },
    "25-50": { label: "25-50 Pages", multiplier: 1.95, complexityWeight: 15 },
    "50-100": { label: "50-100 Pages", multiplier: 2.5, complexityWeight: 25 },
    "100+": { label: "100+ Pages", multiplier: 3.8, complexityWeight: 40 }
  },

  // Section 3: Design Complexity Multipliers
  designComplexities: {
    template: { label: "Basic Template Design", multiplier: 1.0, addHours: 10, complexityWeight: 2 },
    customized: { label: "Customized Template Design", multiplier: 1.2, addHours: 25, complexityWeight: 6 },
    premium: { label: "Premium Original Design", multiplier: 1.5, addHours: 55, complexityWeight: 12 },
    luxury: { label: "Luxury Brand Art Design", multiplier: 1.85, addHours: 90, complexityWeight: 20 },
    custom: { label: "Fully Custom Bespoke UI/UX", multiplier: 2.2, addHours: 140, complexityWeight: 28 }
  },

  // Section 4: Responsive Design Options
  responsive: {
    desktop: { label: "Desktop Only", multiplier: 1.0, addHours: 0, complexityWeight: 0 },
    mobile: { label: "Desktop + Mobile Responsive", multiplier: 1.25, addHours: 20, complexityWeight: 8 },
    tablet: { label: "Desktop + Mobile + Tablet Responsive", multiplier: 1.4, addHours: 35, complexityWeight: 14 }
  },

  // Section 5: Authentication Features
  authFeatures: {
    login: { label: "User Login System", cost: 200, hours: 8, complexityWeight: 3 },
    signup: { label: "User Registration System", cost: 200, hours: 8, complexityWeight: 3 },
    otp: { label: "OTP Phone/Email Verification", cost: 400, hours: 16, complexityWeight: 6 },
    social: { label: "Social OAuth Login (Google, Apple, Facebook)", cost: 350, hours: 12, complexityWeight: 5 },
    mfa: { label: "Multi-Factor Authentication (MFA/2FA)", cost: 600, hours: 22, complexityWeight: 8 },
    recovery: { label: "Secure Password Recovery System", cost: 200, hours: 6, complexityWeight: 2 }
  },

  // Section 6: User Management
  userManagement: {
    profiles: { label: "Customizable User Profiles", cost: 300, hours: 10, complexityWeight: 4 },
    user_dashboard: { label: "Interactive User Dashboard", cost: 500, hours: 18, complexityWeight: 6 },
    roles: { label: "Role-Based Access Control (RBAC)", cost: 600, hours: 20, complexityWeight: 8 },
    permissions: { label: "Granular UI & API Permissions", cost: 450, hours: 15, complexityWeight: 5 },
    activity: { label: "User Activity Logs & History Auditing", cost: 350, hours: 12, complexityWeight: 4 }
  },

  // Section 7: E-commerce Features
  ecommerceFeatures: {
    listings: { label: "Dynamic Product Catalog/Listings", cost: 400, hours: 14, complexityWeight: 5 },
    categories: { label: "Multi-level Categories & Tags", cost: 250, hours: 8, complexityWeight: 2 },
    filters: { label: "Advanced Search & Faceted Filters", cost: 450, hours: 16, complexityWeight: 6 },
    wishlist: { label: "Shopping Wishlist/Saved Items", cost: 200, hours: 6, complexityWeight: 2 },
    cart: { label: "Persistent Shopping Cart System", cost: 300, hours: 10, complexityWeight: 4 },
    checkout: { label: "Secure Checkout Flow & Data Validation", cost: 600, hours: 20, complexityWeight: 7 },
    coupons: { label: "Dynamic Coupon & Discount Engine", cost: 400, hours: 12, complexityWeight: 4 },
    inventory: { label: "Automated Stock & Inventory Manager", cost: 800, hours: 25, complexityWeight: 8 },
    tracking: { label: "Customer Order Tracking & Receipts", cost: 500, hours: 16, complexityWeight: 5 },
    vendor: { label: "Multi-Vendor/Seller Support Suite", cost: 1500, hours: 45, complexityWeight: 15 },
    subscriptions: { label: "Recurring Memberships & Subscriptions", cost: 950, hours: 30, complexityWeight: 10 }
  },

  // Section 8: Payment Integrations
  paymentIntegrations: {
    stripe: { label: "Stripe API Integration", cost: 400, hours: 12, complexityWeight: 4 },
    paypal: { label: "PayPal Integration", cost: 350, hours: 10, complexityWeight: 3 },
    razorpay: { label: "Razorpay Checkout Integration", cost: 350, hours: 10, complexityWeight: 3 },
    payu: { label: "PayU Merchant Portal", cost: 350, hours: 10, complexityWeight: 3 },
    cashfree: { label: "Cashfree Settlement System", cost: 350, hours: 10, complexityWeight: 3 },
    multiple: { label: "Smart Multi-Gateway Switcher", cost: 1000, hours: 30, complexityWeight: 10 }
  },

  // Section 9: AI Features
  aiFeatures: {
    chatbot: { label: "Conversational AI Chatbot agent", cost: 1200, hours: 35, complexityWeight: 15 },
    recommendation: { label: "AI-Powered Product Recommendation", cost: 1500, hours: 40, complexityWeight: 18 },
    aisearch: { label: "Semantic Smart AI Search", cost: 900, hours: 25, complexityWeight: 10 },
    contentgen: { label: "Automated Content Writer Engine", cost: 1100, hours: 30, complexityWeight: 12 },
    imagegen: { label: "Generative AI Image Customizer", cost: 1300, hours: 35, complexityWeight: 14 },
    aianalytics: { label: "AI Predictive Analytics Dashboard", cost: 1400, hours: 40, complexityWeight: 16 },
    aisupport: { label: "AI Customer Support Ticketing Agent", cost: 1200, hours: 32, complexityWeight: 12 }
  },

  // Section 10: Admin Panel Features
  adminPanelFeatures: {
    admin_dashboard: { label: "Full Management Dashboard UI", cost: 600, hours: 18, complexityWeight: 6 },
    admin_analytics: { label: "Real-time Charting & Metrics panel", cost: 800, hours: 24, complexityWeight: 8 },
    admin_reports: { label: "Automated Business Reports (PDF/CSV)", cost: 500, hours: 15, complexityWeight: 5 },
    admin_cms: { label: "Content Management (Blogs, Pages Editor)", cost: 700, hours: 20, complexityWeight: 7 },
    admin_usermgmt: { label: "Admin User Role/Status Control System", cost: 500, hours: 15, complexityWeight: 5 },
    admin_prodmgmt: { label: "Product & Inventory Admin Manager", cost: 600, hours: 18, complexityWeight: 6 },
    admin_logs: { label: "Audit Logs & System Activity Viewers", cost: 400, hours: 12, complexityWeight: 4 }
  },

  // Section 11: SEO Features
  seoFeatures: {
    technical: { label: "Advanced Speed & Meta Tag SEO Tuning", cost: 300, hours: 8, complexityWeight: 3 },
    onpage: { label: "On-Page SEO Auditing Engine", cost: 250, hours: 6, complexityWeight: 2 },
    blogseo: { label: "SEO Content Scoring Assistant", cost: 200, hours: 6, complexityWeight: 2 },
    schema: { label: "Rich Schema & JSON-LD Structured Data", cost: 250, hours: 8, complexityWeight: 2 },
    sitemap: { label: "Dynamic XML Sitemap & Robots Automation", cost: 150, hours: 4, complexityWeight: 1 },
    seoanalytics: { label: "Google Search Console Panel Connectors", cost: 350, hours: 10, complexityWeight: 3 }
  },

  // Section 12: Security Features
  securityFeatures: {
    ssl: { label: "Premium SSL & DNS Security Configuration", cost: 150, hours: 4, complexityWeight: 1 },
    firewall: { label: "Cloudflare Web Application Firewall (WAF)", cost: 400, hours: 10, complexityWeight: 4 },
    ddos: { label: "High-grade DDoS Mitigation Setup", cost: 550, hours: 14, complexityWeight: 5 },
    encryption: { label: "AES-256 DB Cryptographic System", cost: 800, hours: 20, complexityWeight: 8 },
    monitoring: { label: "24/7 Security Vulnerability Scanners", cost: 500, hours: 15, complexityWeight: 5 },
    auditlogs: { label: "Compliance & Cyber-Security Audit Logs", cost: 400, hours: 12, complexityWeight: 4 }
  },

  // Section 15: Advanced Features
  advancedFeatures: {
    multilang: { label: "Dynamic Multi-Language Translation Suite", cost: 600, hours: 18, complexityWeight: 6 },
    multicurrency: { label: "Real-time Multi-Currency Converters", cost: 450, hours: 12, complexityWeight: 4 },
    livechat: { label: "Instant Websocket Live Customer Chat", cost: 500, hours: 14, complexityWeight: 5 },
    streaming: { label: "HD Video/Audio Hosting & Streaming Core", cost: 1800, hours: 50, complexityWeight: 16 },
    booking: { label: "Interactive Booking & Rescheduling Matrix", cost: 1100, hours: 30, complexityWeight: 10 },
    appointment: { label: "Direct Calendar Appointment Scheduler", cost: 900, hours: 24, complexityWeight: 8 },
    lms: { label: "Full Course Learning Management System", cost: 2200, hours: 60, complexityWeight: 18 },
    membership: { label: "Locked Gated Content Subscription System", cost: 1000, hours: 28, complexityWeight: 9 },
    forum: { label: "Community Forum & Nested Thread System", cost: 950, hours: 26, complexityWeight: 8 },
    social: { label: "User Feeds, Friendships & Activity Timelines", cost: 1400, hours: 40, complexityWeight: 12 }
  },

  // API Presets for Quick Insertion (Section 13)
  apiPresets: [
    { name: "Google Maps API", cost: 250, hours: 8, complexity: 3 },
    { name: "WhatsApp Chat API", cost: 200, hours: 6, complexity: 2 },
    { name: "Salesforce / CRM API", cost: 600, hours: 18, complexity: 6 },
    { name: "SAP / ERP Integration API", cost: 1200, hours: 35, complexity: 12 },
    { name: "SendGrid Email Dispatcher API", cost: 150, hours: 4, complexity: 1 },
    { name: "Twilio SMS & Phone API", cost: 300, hours: 10, complexity: 3 }
  ],

  // AI Association Rules for recommending missing features
  recommendationRules: [
    {
      trigger: { field: "purpose", value: "ecommerce" },
      recommend: [
        { section: "ecommerceFeatures", key: "wishlist", reason: "E-commerce sites see a 30% conversion lift with Wishlists" },
        { section: "ecommerceFeatures", key: "coupons", reason: "Coupons incentivize first-time buyers and clean cart abandonment" },
        { section: "ecommerceFeatures", key: "tracking", reason: "Order tracking cuts down customer support requests by 45%" },
        { section: "paymentIntegrations", key: "stripe", reason: "Stripe handles 80%+ of card checkouts globally" }
      ]
    },
    {
      trigger: { field: "purpose", value: "saas" },
      recommend: [
        { section: "authFeatures", key: "mfa", reason: "B2B SaaS clients require MFA for corporate compliance" },
        { section: "ecommerceFeatures", key: "subscriptions", reason: "Automates monthly/annual recurring billing cycles" },
        { section: "userManagement", key: "roles", reason: "Allows users to manage Team admin and employee accesses" },
        { section: "securityFeatures", key: "encryption", reason: "Secures sensitive proprietary client and profile data" }
      ]
    },
    {
      trigger: { field: "purpose", value: "educational" },
      recommend: [
        { section: "advancedFeatures", key: "lms", reason: "Standard courses require structured lecture frameworks" },
        { section: "userManagement", key: "user_dashboard", reason: "Student/Teacher trackers display performance metrics" },
        { section: "advancedFeatures", key: "membership", reason: "Safeguards premium course materials behind payment wall" }
      ]
    },
    {
      trigger: { field: "purpose", value: "blog" },
      recommend: [
        { section: "seoFeatures", key: "technical", reason: "Technical optimization increases Google Search Visibility" },
        { section: "seoFeatures", key: "sitemap", reason: "Helps Google crawl and index pages as soon as they are written" },
        { section: "adminPanelFeatures", key: "admin_cms", reason: "Rich WYSIWYG editor helps compose and style articles easily" }
      ]
    },
    {
      trigger: { field: "purpose", value: "streaming" },
      recommend: [
        { section: "advancedFeatures", key: "streaming", reason: "Configures video CDN delivery pipelines" },
        { section: "securityFeatures", key: "encryption", reason: "Restricts media links to protect digital rights (DRM)" },
        { section: "advancedFeatures", key: "membership", reason: "Locks streaming contents behind paywalls" }
      ]
    },
    {
      trigger: { field: "feature", section: "ecommerceFeatures", key: "checkout" },
      recommend: [
        { section: "securityFeatures", key: "ssl", reason: "SSL is mandatory for PCI-DSS compliance during payments" },
        { section: "paymentIntegrations", key: "multiple", reason: "Providing backups reduces payment gateway failure dropout rates" }
      ]
    },
    {
      trigger: { field: "feature", section: "aiFeatures", key: "chatbot" },
      recommend: [
        { section: "advancedFeatures", key: "livechat", reason: "Allows seamless handoff to human support representatives" }
      ]
    }
  ]
};

// If using ES modules in browser, we can define globally or export. We will hook on window for simplicity.
if (typeof window !== "undefined") {
  window.PRICING_CONFIG = PRICING_CONFIG;
}
