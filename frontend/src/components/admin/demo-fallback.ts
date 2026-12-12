import type { AdminOverview, CrmDemoData, CrmDriver, CrmRoute, CrmSettings } from "@/lib/types";

export const FALLBACK_OVERVIEW: AdminOverview = {
  period_days: 7,
  kpis: {
    orders_in_period: 12,
    unpaid_in_period: 1864.5,
    total_owed: 9950.5,
    products_needing_reorder: 3,
    negative_stock: 0,
    pending_approvals: 2,
    customers: 28,
    products: 42,
  },
  health_banner: [
    {
      id: "demo_banner",
      severity: "info",
      title: "Showing preview data — API reconnecting",
      fix: "Live numbers appear once the backend responds.",
      count: 0,
    },
  ],
  recent_orders: [],
  biggest_stock_gaps: [
    { id: "demo-1", name: '9" Foil Containers', stock: 12 },
    { id: "demo-2", name: 'Pizza Boxes 12"', stock: 8 },
    { id: "demo-3", name: "Cola 330ml Case", stock: 4 },
  ],
  pending_customers: [],
  routes_this_week: [],
  today_weekday: new Date().toLocaleDateString("en-GB", { weekday: "long" }),
};

/** Always-available client preview data if API seed has not persisted yet. */
export const FALLBACK_DEMO: CrmDemoData = {
  label: "Local demo preview",
  deliveries: [
    {
      id: "del-1001",
      date: "12/12/2026",
      route: "Bolton / Bolton VAT / Walk-in",
      driver: "Imran Khan",
      customer: "Bolton Chippy",
      status: "Delivered",
      cash_collected: 86.4,
      invoices: "GIG-2026-1042",
    },
    {
      id: "del-1002",
      date: "12/12/2026",
      route: "Bolton / Bolton VAT / Walk-in",
      driver: "Imran Khan",
      customer: "Taste of Punjab",
      status: "Delivered",
      cash_collected: 124,
      invoices: "GIG-2026-1043",
    },
    {
      id: "del-1003",
      date: "12/12/2026",
      route: "Bolton / Bolton VAT / Walk-in",
      driver: "Imran Khan",
      customer: "Village Grill",
      status: "Failed — closed",
      cash_collected: 0,
      invoices: "GIG-2026-1044",
    },
    {
      id: "del-1004",
      date: "11/12/2026",
      route: "Rochdale",
      driver: "Asif Ali",
      customer: "Rochdale Kebab House",
      status: "Delivered",
      cash_collected: 210.5,
      invoices: "GIG-2026-1038",
    },
    {
      id: "del-1005",
      date: "11/12/2026",
      route: "Rochdale",
      driver: "Asif Ali",
      customer: "Spice Route",
      status: "Part delivered",
      cash_collected: 45,
      invoices: "GIG-2026-1039",
    },
  ],
  suppliers: [
    {
      id: "sup-shahid",
      name: "Shahid Drinks",
      contact: "Shahid",
      phone: "0161 555 0199",
      balance: 1840,
      last_order: "08/12/2026",
      status: "Received",
    },
    {
      id: "sup-foilco",
      name: "FoilCo Packaging",
      contact: "Lisa",
      phone: "0161 555 0177",
      balance: 920.5,
      last_order: "05/12/2026",
      status: "Sent",
    },
    {
      id: "sup-flour",
      name: "Northern Flour Mills",
      contact: "Dave",
      phone: "01204 555010",
      balance: 0,
      last_order: "01/12/2026",
      status: "Draft",
    },
  ],
  purchase_orders: [
    {
      id: "po-2201",
      supplier: "Shahid Drinks",
      date: "08/12/2026",
      lines: 14,
      total_cost: 1840,
      margin: "22%",
      status: "Received",
    },
    {
      id: "po-2202",
      supplier: "FoilCo Packaging",
      date: "05/12/2026",
      lines: 9,
      total_cost: 920.5,
      margin: "31%",
      status: "Sent",
    },
    {
      id: "po-2203",
      supplier: "Northern Flour Mills",
      date: "12/12/2026",
      lines: 4,
      total_cost: 410,
      margin: "18%",
      status: "Draft",
    },
  ],
  payments: [
    {
      id: "pay-9001",
      date: "12/12/2026",
      customer: "Bolton Chippy",
      method: "Cash",
      amount: 86.4,
      allocated_to: "GIG-2026-1042",
    },
    {
      id: "pay-9002",
      date: "11/12/2026",
      customer: "Taste of Punjab",
      method: "Bank transfer",
      amount: 250,
      allocated_to: "GIG-2026-1011, GIG-2026-1020",
    },
    {
      id: "pay-9003",
      date: "10/12/2026",
      customer: "Papa's Pizza",
      method: "Bank card",
      amount: 175.2,
      allocated_to: "GIG-2026-1005",
    },
    {
      id: "pay-9004",
      date: "09/12/2026",
      customer: "Fresh Slice",
      method: "Direct debit",
      amount: 400,
      allocated_to: "Statement Dec",
    },
  ],
  expenses: [
    { id: "exp-1", date: "10/12/2026", type: "Fuel", method: "Bank card", total: 148.6, vat: 24.77 },
    {
      id: "exp-2",
      date: "08/12/2026",
      type: "Warehouse supplies",
      method: "Bank transfer",
      total: 62.4,
      vat: 10.4,
    },
    { id: "exp-3", date: "03/12/2026", type: "Van service", method: "Cheque", total: 320, vat: 53.33 },
  ],
  reports: {
    sales_by_category: [
      { label: "Packaging", value: 12480 },
      { label: "Drinks", value: 9320.5 },
      { label: "Frozen", value: 7105 },
      { label: "Grocery", value: 4860.25 },
      { label: "Spices", value: 2210 },
    ],
    aged_debt: [
      { bucket: "0–30", amount: 6420 },
      { bucket: "31–60", amount: 2180.5 },
      { bucket: "61–90", amount: 940 },
      { bucket: "90+", amount: 410 },
    ],
    vat_summary: { vat_sales: 18640, non_vat_sales: 9240, vat_collected: 3106.67 },
    driver_cash: [
      { driver: "Imran Khan", collected: 1240.8 },
      { driver: "Asif Ali", collected: 980.5 },
      { driver: "Jamie Cole", collected: 640 },
      { driver: "Sara Bennett", collected: 710.25 },
    ],
    low_stock: [
      { name: '9" Foil Containers', stock: 12, reorder: 48 },
      { name: 'Pizza Boxes 12"', stock: 8, reorder: 40 },
      { name: "Cola 330ml Case", stock: 4, reorder: 24 },
    ],
  },
};

export const FALLBACK_DRIVERS: CrmDriver[] = [
  { id: "drv-imran-khan", name: "Imran Khan", phone: "07700 900112", active: true },
  { id: "drv-asif-ali", name: "Asif Ali", phone: "07700 900223", active: true },
  { id: "drv-jamie-cole", name: "Jamie Cole", phone: "07700 900334", active: true },
  { id: "drv-sara-bennett", name: "Sara Bennett", phone: "07700 900445", active: true },
];

export const FALLBACK_ROUTES: CrmRoute[] = [
  {
    id: "rte-mon-bolton",
    name: "Bolton / Bolton VAT / Walk-in",
    weekday: "Monday",
    driver_id: "drv-imran-khan",
    stops: ["Bolton Chippy", "Taste of Punjab", "Walk-in counter"],
    active: true,
  },
  {
    id: "rte-tue-rochdale",
    name: "Rochdale",
    weekday: "Tuesday",
    driver_id: "drv-asif-ali",
    stops: ["Rochdale Kebab House", "Fresh Slice"],
    active: true,
  },
  {
    id: "rte-wed-oldham",
    name: "Oldham",
    weekday: "Wednesday",
    driver_id: "drv-jamie-cole",
    stops: ["Oldham Fried Chicken", "Village Grill"],
    active: true,
  },
  {
    id: "rte-thu-stockport",
    name: "Stockport / Fresh Wholesale",
    weekday: "Thursday",
    driver_id: "drv-sara-bennett",
    stops: ["Stockport Chippy", "Fresh Wholesale Depot"],
    active: true,
  },
  {
    id: "rte-fri-balances",
    name: "Customer Balances",
    weekday: "Friday",
    driver_id: "drv-imran-khan",
    stops: ["Balance collections — North"],
    active: true,
  },
  {
    id: "rte-sat-wholesale",
    name: "Wholesale Orders",
    weekday: "Saturday",
    driver_id: "drv-asif-ali",
    stops: ["Cash & carry pickups"],
    active: true,
  },
  {
    id: "rte-sun-warrington",
    name: "Warrington",
    weekday: "Sunday",
    driver_id: "drv-jamie-cole",
    stops: ["Warrington Grill"],
    active: true,
  },
];

export function withDemoSettings(settings: CrmSettings | null): CrmSettings | null {
  if (!settings) return settings;
  return {
    ...settings,
    company: {
      ...settings.company,
      address: settings.company.address || "Unit 4, Trafford Park Industrial Estate, Manchester M17 1AY",
      vat_number: settings.company.vat_number || "GB 312 4587 90",
      phone: settings.company.phone || "0161 555 0142",
      bank_details:
        settings.company.bank_details || "Sort 20-45-67 · Acc 84729103 · Gig Food Service Ltd",
    },
    drivers: settings.drivers?.length ? settings.drivers : FALLBACK_DRIVERS,
    routes: settings.routes?.length ? settings.routes : FALLBACK_ROUTES,
    staff: settings.staff?.length
      ? settings.staff
      : [
          { id: "stf-admin", name: "Office Admin", email: "admin@gigltd.uk", role: "admin", active: true },
          { id: "stf-office", name: "Ayesha Malik", email: "ayesha@gigltd.uk", role: "office", active: true },
          { id: "stf-wh", name: "Tom Hughes", email: "tom@gigltd.uk", role: "warehouse", active: true },
          { id: "stf-drv", name: "Imran Khan", email: "imran@gigltd.uk", role: "driver", active: true },
        ],
  };
}
