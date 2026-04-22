import { Button, Col, Form, Input, Row, Select, Space } from 'antd';
import MyDatePicker from '@/components/MyDatePicker';
import { findOrderByCode, getCustomers, getOrders, getProducts, saveOrders } from '@/services/DonHang';
import type { Order, OrderStatus } from '@/services/DonHang/typing';
import { useEffect, useMemo } from 'react';
import { useModel } from 'umi';
import { message } from 'antd';

const statusOptions: OrderStatus[] = ['Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Hủy'];

const OrderForm = () => {
  const [form] = Form.useForm();
  const { current, isEdit, setVisible, loadOrders } = useModel('donhang');
  const customerOptions = getCustomers().map((item) => ({ label: item.name, value: item.name }));
  const productList = getProducts();
  const selectedIds = Form.useWatch('products', form) || [];

  const selectedProducts = useMemo(
    () => productList.filter((product) => selectedIds.includes(product.id)),
    [productList, selectedIds],
  );

  const total = selectedProducts.reduce((sum, item) => sum + item.price, 0);

  useEffect(() => {
    if (current && isEdit) {
      form.setFieldsValue({
        orderCode: current.orderCode,
        customer: current.customer,
        orderDate: current.orderDate,
        status: current.status,
        products: current.items.map((item) => item.productId),
      });
      return;
    }
    form.resetFields();
    form.setFieldsValue({ status: 'Chờ xác nhận' });
  }, [current, isEdit, form]);

  const onFinish = async (values: any) => {
    const orderCode = values.orderCode?.trim();
    if (!orderCode) {
      message.error('Mã đơn hàng không được để trống');
      return;
    }
    if (findOrderByCode(orderCode, current?.id)) {
      message.error('Mã đơn hàng đã tồn tại');
      return;
    }
    const products = getProducts().filter((product) => values.products?.includes(product.id));
    if (!products.length) {
      message.error('Vui lòng chọn ít nhất một sản phẩm');
      return;
    }
    const next: Order = {
      id: current?.id ?? `${Date.now()}`,
      orderCode,
      customer: values.customer,
      orderDate: values.orderDate,
      status: values.status,
      items: products.map((product) => ({
        productId: product.id,
        productName: product.name,
        price: product.price,
      })),
      total: products.reduce((sum, product) => sum + product.price, 0),
    };

    const list = getOrders();
    const nextOrders = isEdit
      ? list.map((order) => (order.id === current?.id ? next : order))
      : [...list, next];

    saveOrders(nextOrders);
    loadOrders();
    setVisible(false);
    message.success(isEdit ? 'Cập nhật đơn hàng thành công' : 'Thêm đơn hàng thành công');
  };

  return (
    <Form form={form} layout='vertical' onFinish={onFinish} preserve={false}>
      <Row gutter={[12, 0]}>
        <Col span={24} md={12}>
          <Form.Item
            name='orderCode'
            label='Mã đơn hàng'
            rules={[{ required: true, message: 'Nhập mã đơn hàng' }]}
          >
            <Input placeholder='Nhập mã đơn hàng' />
          </Form.Item>
        </Col>
        <Col span={24} md={12}>
          <Form.Item
            name='customer'
            label='Khách hàng'
            rules={[{ required: true, message: 'Chọn khách hàng' }]}
          >
            <Select options={customerOptions} placeholder='Chọn khách hàng' />
          </Form.Item>
        </Col>
        <Col span={24} md={12}>
          <Form.Item
            name='orderDate'
            label='Ngày đặt hàng'
            rules={[{ required: true, message: 'Chọn ngày đặt hàng' }]}
          >
            <MyDatePicker saveFormat='YYYY-MM-DD' format='DD/MM/YYYY' />
          </Form.Item>
        </Col>
        <Col span={24} md={12}>
          <Form.Item
            name='status'
            label='Trạng thái'
            rules={[{ required: true, message: 'Chọn trạng thái' }]}
          >
            <Select options={statusOptions.map((status) => ({ label: status, value: status }))} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            name='products'
            label='Sản phẩm'
            rules={[{ required: true, message: 'Chọn sản phẩm' }]}
          >
            <Select
              mode='multiple'
              options={productList.map((product) => ({
                label: `${product.name} - ${product.price.toLocaleString()}đ`,
                value: product.id,
              }))}
              placeholder='Chọn sản phẩm'
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Space direction='vertical' style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div>Đơn hàng gồm {selectedProducts.length} sản phẩm</div>
              <div style={{ fontWeight: 600 }}>Tổng tiền: {total.toLocaleString()} đ</div>
            </div>
          </Space>
        </Col>
        <Col span={24} style={{ textAlign: 'right' }}>
          <Space>
            <Button onClick={() => setVisible(false)}>Đóng</Button>
            <Button type='primary' htmlType='submit'>
              Lưu
            </Button>
          </Space>
        </Col>
      </Row>
    </Form>
  );
};

export default OrderForm;
