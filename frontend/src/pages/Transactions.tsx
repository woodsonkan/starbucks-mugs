import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, InputNumber, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getTransactions, addTransaction, deleteTransaction, getChannels } from '../services/api';

const Transactions = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => { loadData(); loadChannels(); }, []);

  const loadData = async () => {
    setLoading(true);
    try { const res = await getTransactions(); setData(res.data.data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const loadChannels = async () => {
    try { const res = await getChannels(); setChannels(res.data); }
    catch (error) { console.error(error); }
  };

  const handleSubmit = async (values: any) => {
    try {
      await addTransaction({ ...values, date: values.date?.format('YYYY-MM-DD') });
      message.success('Added');
      setModalOpen(false);
      loadData();
    } catch (error) { message.error('Failed'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTransaction(id);
      message.success('Deleted');
      loadData();
    } catch (error) { message.error('Failed'); }
  };

  const columns = [
    { title: t('transaction.type'), dataIndex: 'type', key: 'type', width: 60, render: (s: string) => s === 'BUY' ? t('transaction.buy') : t('transaction.sell') },
    { title: t('mugs.name'), dataIndex: ['mug', 'nameCn'], key: 'name', width: isMobile ? 100 : 150 },
    ...(isMobile ? [] : [{ title: t('transaction.date'), dataIndex: 'date', key: 'date', width: 100 }, { title: t('transaction.amount'), dataIndex: 'amount', key: 'amount', width: 100, render: (v: number) => `¥${v}` }, { title: t('transaction.channel'), dataIndex: ['channel', 'name'], key: 'channel', width: 100 }] as any),
    { title: t('common.actions'), key: 'actions', width: 60, render: (_: any, r: any) => <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)} /> },
  ];

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 20 : 24, marginBottom: 16 }}>{t('transaction.title')}</h1>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)} style={{ marginBottom: 16 }}>{t('common.add')}</Button>
      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" scroll={{ x: 'max-content' }} />
      <Modal title={t('common.add')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={form.submit} okText={t('common.confirm')} cancelText={t('common.cancel')}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="type" label={t('transaction.type')} rules={[{ required: true }]}>
            <Select options={[{ label: t('transaction.buy'), value: 'BUY' }, { label: t('transaction.sell'), value: 'SELL' }]} />
          </Form.Item>
          <Form.Item name="mugId" label="Mug ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="date" label={t('transaction.date')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="amount" label={t('transaction.amount')}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="fees" label={t('transaction.fees')}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="channelId" label={t('transaction.channel')}><Select options={channels.map(c => ({ label: c.name, value: c.id }))} allowClear /></Form.Item>
          <Form.Item name="notes" label={t('collection.notes')}><Input.TextArea /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Transactions;
