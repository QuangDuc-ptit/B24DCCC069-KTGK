import type { Customer, Order, Product } from './typing';

const STORAGE_KEY = 'ORDERS_DATA';

const customers: Customer[] = [
  { id: 'c1', name: 'Nguyễn Văn A' },
  { id: 'c2', name: 'Trần Thị B' },
  { id: 'c3', name: 'Lê Thị C' },
  { id: 'c4', name: 'Phạm Văn D' },
  { id: 'c5', name: 'Hoàng Thị E' },
];

const products: Product[] = [
  { id: 'p1', name: 'Áo sơ mi', price: 250000 },
  { id: 'p2', name: 'Quần jean', price: 320000 },
  { id: 'p3', name: 'Đồng hồ', price: 850000 },
  { id: 'p4', name: 'Giày thể thao', price: 550000 },
  { id: 'p5', name: 'Túi xách', price: 420000 },
];

const initialOrders: Order[] = [
  {
    id: 'o1',
    orderCode: 'DH001',
    customer: customers[0].name,
    orderDate: '2026-04-18',
    status: 'Chờ xác nhận',
    total: products[0].price + products[1].price,
    items: [
      { productId: products[0].id, productName: products[0].name, price: products[0].price },
      { productId: products[1].id, productName: products[1].name, price: products[1].price },
    ],
  },
  {
    id: 'o2',
    orderCode: 'DH002',
    customer: customers[1].name,
    orderDate: '2026-04-17',
    status: 'Đang giao',
    total: products[3].price,
    items: [{ productId: products[3].id, productName: products[3].name, price: products[3].price }],
  },
  {
    id: 'o3',
    orderCode: 'DH003',
    customer: customers[2].name,
    orderDate: '2026-04-15',
    status: 'Hoàn thành',
    total: products[2].price + products[4].price,
    items: [
      { productId: products[2].id, productName: products[2].name, price: products[2].price },
      { productId: products[4].id, productName: products[4].name, price: products[4].price },
    ],
  },
];

export const getCustomers = (): Customer[] => customers;
export const getProducts = (): Product[] => products;

export const getOrders = (): Order[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialOrders));
    return initialOrders;
  }
  try {
    return JSON.parse(data) as Order[];
  } catch {
    return [];
  }
};

export const saveOrders = (orders: Order[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
};

export const findOrderByCode = (code: string, excludeId?: string): Order | undefined =>
  getOrders().find((order) => order.orderCode === code && order.id !== excludeId);
