export type OrderStatus = 'Chờ xác nhận' | 'Đang giao' | 'Hoàn thành' | 'Hủy';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customer: string;
  orderDate: string;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
}

export interface Customer {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
}
