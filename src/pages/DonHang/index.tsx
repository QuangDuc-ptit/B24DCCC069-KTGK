import { Button, Card, Col, Descriptions, Input, Modal, Row, Select, Space, Table, Tag, Tooltip } from 'antd';
import { DeleteOutlined, EditOutlined, StopOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/lib/table';
import { useEffect, useMemo, useState } from 'react';
import { useModel } from 'umi';
import OrderForm from './Form';
import { saveOrders } from '@/services/DonHang';
import type { Order, OrderStatus } from '@/services/DonHang/typing';
import { message } from 'antd';

const statusOptions: OrderStatus[] = ['Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Hủy'];

const getStatusColor = (status: OrderStatus) => {
  if (status === 'Chờ xác nhận') return 'orange';
  if (status === 'Đang giao') return 'blue';
  if (status === 'Hoàn thành') return 'green';
  return 'red';
};

const DonHangPage = () => {
  const { orders, visible, isEdit, loadOrders, setVisible, setCurrent, setIsEdit } = useModel('donhang');
  const [keyword, setKeyword] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'Tất cả' | OrderStatus>('Tất cả');

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(
    () =>
      orders
        .filter((order) => {
          const keywordValue = `${order.orderCode} ${order.customer}`.toLowerCase();
          const value = keyword.toLowerCase();
          return keyword ? keywordValue.includes(value) : true;
        })
        .filter((order) => (statusFilter === 'Tất cả' ? true : order.status === statusFilter)),
    [orders, keyword, statusFilter],
  );

  const stats = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((order) => order.status === 'Chờ xác nhận').length,
      delivering: orders.filter((order) => order.status === 'Đang giao').length,
      done: orders.filter((order) => order.status === 'Hoàn thành').length,
      canceled: orders.filter((order) => order.status === 'Hủy').length,
    }),
    [orders],
  );

  const handleDelete = (order: Order) => {
    Modal.confirm({
      title: 'Xác nhận xóa đơn hàng',
      content: 'Bạn có chắc muốn xóa đơn hàng này?',
      onOk: () => {
        saveOrders(orders.filter((item) => item.id !== order.id));
        loadOrders();
        message.success('Xóa đơn hàng thành công');
      },
    });
  };

  const handleCancelOrder = (order: Order) => {
    if (order.status !== 'Chờ xác nhận') {
      message.warning('Chỉ có thể hủy đơn hàng ở trạng thái Chờ xác nhận');
      return;
    }
    Modal.confirm({
      title: 'Hủy đơn hàng',
      content: 'Đơn hàng sẽ được chuyển sang trạng thái Hủy',
      onOk: () => {
        saveOrders(
          orders.map((item) =>
            item.id === order.id
              ? {
                  ...item,
                  status: 'Hủy',
                }
              : item,
          ),
        );
        loadOrders();
        message.success('Đơn hàng đã được hủy');
      },
    });
  };

  const handleEdit = (order: Order) => {
    setCurrent(order);
    setIsEdit(true);
    setVisible(true);
  };

  const columns: ColumnsType<Order> = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'orderCode',
      key: 'orderCode',
      sorter: (a: Order, b: Order) => a.orderCode.localeCompare(b.orderCode),
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer',
      key: 'customer',
      sorter: (a: Order, b: Order) => a.customer.localeCompare(b.customer),
    },
    {
      title: 'Ngày đặt hàng',
      dataIndex: 'orderDate',
      key: 'orderDate',
      sorter: (a: Order, b: Order) => a.orderDate.localeCompare(b.orderDate),
      render: (value: string) => value.split('-').reverse().join('/'),
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      sorter: (a: Order, b: Order) => a.total - b.total,
      render: (value: number) => value.toLocaleString() + ' đ',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (value: OrderStatus) => <Tag color={getStatusColor(value)}>{value}</Tag>,
      filters: statusOptions.map((status) => ({ text: status, value: status })),
      onFilter: (value: any, record: Order) => record.status === value,
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 250,
      render: (_: any, record: Order) => (
        <Space>
          <Tooltip title='Chỉnh sửa đơn hàng'>
            <Button type='primary' shape='circle' icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Tooltip title='Xóa đơn hàng'>
            <Button danger shape='circle' icon={<DeleteOutlined />} onClick={() => handleDelete(record)} />
          </Tooltip>
          <Tooltip title='Hủy đơn hàng'>
            <Button
              danger
              shape='circle'
              icon={<StopOutlined />}
              disabled={record.status !== 'Chờ xác nhận'}
              onClick={() => handleCancelOrder(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Card title='Quản lý đơn hàng' extra={null}>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24} md={16}>
          <Space style={{ width: '100%' }} wrap>
            <Input.Search
              allowClear
              placeholder='Tìm mã đơn hàng hoặc khách hàng'
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              style={{ minWidth: 280 }}
            />
            <Select
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
              options={[
                { label: 'Tất cả', value: 'Tất cả' },
                ...statusOptions.map((status) => ({ label: status, value: status })),
              ]}
              style={{ width: 200 }}
            />
          </Space>
        </Col>
        <Col span={24} md={8} style={{ textAlign: 'right' }}>
          <Button
            type='primary'
            onClick={() => {
              setCurrent(undefined);
              setIsEdit(false);
              setVisible(true);
            }}
          >
            Thêm đơn hàng
          </Button>
        </Col>
      </Row>
      <Descriptions column={3} bordered size='small' style={{ marginBottom: 16 }}>
        <Descriptions.Item label='Tổng đơn'>{stats.total}</Descriptions.Item>
        <Descriptions.Item label='Chờ xác nhận'>{stats.pending}</Descriptions.Item>
        <Descriptions.Item label='Đang giao'>{stats.delivering}</Descriptions.Item>
        <Descriptions.Item label='Hoàn thành'>{stats.done}</Descriptions.Item>
        <Descriptions.Item label='Hủy'>{stats.canceled}</Descriptions.Item>
      </Descriptions>
      <Table<Order>
        rowKey='id'
        columns={columns}
        dataSource={filteredOrders}
        pagination={{ pageSize: 8 }}
      />
      <Modal
        destroyOnClose
        title={isEdit ? 'Chỉnh sửa đơn hàng' : 'Thêm đơn hàng'}
        visible={visible}
        footer={null}
        onCancel={() => setVisible(false)}
      >
        <OrderForm />
      </Modal>
    </Card>
  );
};

export default DonHangPage;
