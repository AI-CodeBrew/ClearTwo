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
