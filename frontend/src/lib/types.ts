export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  pack?: string;
  unit?: string;
  featured: boolean;
  active: boolean;
};

export type Customer = {
  id: string;
  email: string;
  name: string;
  first_name?: string;
  last_name?: string;
  business_name?: string;
  business_type?: string;
  mobile?: string;
  postcode?: string;
  vat_number?: string;
  status: string;
  created_at?: string;
};

export type CustomerSession = {
  token: string;
  user: Customer;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

export type OrderLine = {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type Order = {
  id: string;
  number: string;
  user_id: string;
  email: string;
  name: string;
  items: OrderLine[];
  total: number;
  status: string;
  created_at: string;
};

export type AdminHealthIssue = {
  id: string;
  severity: "error" | "warning" | "info";
  title: string;
  fix: string;
  count: number;
};

export type AdminHealth = {
  generated_at: string;
  counts: Record<string, number>;
  issues: AdminHealthIssue[];
  samples: Record<string, unknown>;
  migration_plan: { step: number; title: string; detail: string }[];
};

export type AdminOverview = {
  period_days: number;
  kpis: {
    orders_in_period: number;
    unpaid_in_period: number;
    total_owed: number;
    products_needing_reorder: number;
    negative_stock: number;
    pending_approvals: number;
    customers: number;
    products: number;
  };
  health_banner: AdminHealthIssue[];
  recent_orders: Order[];
  biggest_stock_gaps: { id: string; name: string; stock?: number }[];
  pending_customers: Customer[];
  routes_this_week: CrmRoute[];
  today_weekday: string;
};

export type CrmSettings = {
  company: {
    name: string;
    trading_as?: string;
    address?: string;
    vat_number?: string;
    phone?: string;
    email?: string;
    bank_details?: string;
    logo_url?: string;
    primary_colour?: string;
    sidebar_colour?: string;
  };
  tax_codes: { code: string; label: string; rate: number }[];
  payment_methods: { id: string; label: string; enabled: boolean; admin_only?: boolean }[];
  business_rules: Record<string, boolean | number>;
  invoice: Record<string, string | boolean>;
  roles: { id: string; name: string; permissions: string[] }[];
  staff: unknown[];
  drivers: CrmDriver[];
  routes: CrmRoute[];
  adjustment_types: { id: string; label: string }[];
  setup?: { checklist_dismissed?: string[] };
};

export type CrmDriver = {
  id: string;
  name: string;
  phone?: string;
  active?: boolean;
};

export type CrmRoute = {
  id: string;
  name: string;
  weekday: string;
  driver_id?: string;
  stops?: string[];
  active?: boolean;
  is_today?: boolean;
};

export type AuditEntry = {
  id: string;
  at: string;
  actor: string;
  action: string;
  entity: string;
  entity_id: string;
  before?: unknown;
  after?: unknown;
  reason?: string;
};

export type StockLedgerEntry = {
  id: string;
  at: string;
  product_id: string;
  product_name?: string;
  delta: number;
  before: number;
  after: number;
  kind: string;
  reason: string;
  actor: string;
};

export type CrmDemoData = {
  seeded_at?: string;
  label?: string;
  deliveries: {
    id: string;
    date: string;
    route: string;
    driver: string;
    customer: string;
    status: string;
    cash_collected: number;
    invoices: string;
  }[];
  suppliers: {
    id: string;
    name: string;
    contact: string;
    phone: string;
    balance: number;
    last_order: string;
    status: string;
  }[];
  purchase_orders: {
    id: string;
    supplier: string;
    date: string;
    lines: number;
    total_cost: number;
    margin: string;
    status: string;
  }[];
  payments: {
    id: string;
    date: string;
    customer: string;
    method: string;
    amount: number;
    allocated_to: string;
  }[];
  expenses: {
    id: string;
    date: string;
    type: string;
    method: string;
    total: number;
    vat: number;
  }[];
  reports: {
    sales_by_category: { label: string; value: number }[];
    aged_debt: { bucket: string; amount: number }[];
    vat_summary: { vat_sales: number; non_vat_sales: number; vat_collected: number };
    driver_cash: { driver: string; collected: number }[];
    low_stock: { name: string; stock: number; reorder: number }[];
  };
};
