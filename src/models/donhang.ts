import { useState } from 'react';
import { getOrders } from '@/services/DonHang';
import type { Order } from '@/services/DonHang/typing';

export default () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [visible, setVisible] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [current, setCurrent] = useState<Order | undefined>(undefined);

  const loadOrders = () => {
    setOrders(getOrders());
  };

  return {
    orders,
    visible,
    isEdit,
    current,
    setVisible,
    setIsEdit,
    setCurrent,
    loadOrders,
  };
};
