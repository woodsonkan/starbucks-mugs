import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getChannels, createChannel, updateChannel, deleteChannel } from '../services/api';

const Channels = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try { const res = await getChannels(); setData(res.data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingId) { await updateChannel(editingId, values); message.success('Updated'); }
      else { await createChannel(values); message.success('Added'); }
      setModalOpen(false);
      loadData();
    } catch (error) { message.error('Failed'); }
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try { await deleteChannel(id); message.success('Deleted'); loadData(); }
    catch (error) { message.error('Failed'); }
  };

  const columns = [
    { title: t('channel.name'), dataIndex: 'name', key: 'name' },
    { title: t('channel.type'), dataIndex: 'type', key: 'type', render: (s: string) => t(`channel.${s.toLowerCase()}`) },
    { title: t('channel.website'), dataIndex: 'website', key: 'website' },
    { title: t('channel.contact'), dataIndex: 'contact', key: 'contact' },
    { title: t('common.actions'), key: 'actions', render: (_: any, r: any) => (
      <Space><Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)} /><Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)} /></Space>
    )},
  ];

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 20 : 24, marginBottom: 16 }}>{t('channel.title')}</h1>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingId(null); form.resetFields(); setModalOpen(true); }} style={{ marginBottom: 16 }}>{t('common.add')}</Button>
      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" scroll={{ x: 'max-content' }} />
      <Modal title={editingId ? t('common.edit') : t('common.add')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={form.submit} okText={t('common.confirm')} cancelText={t('common.cancel')}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label={t('channel.name')} rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="type" label={t('channel.type')}><Select options={[{ label: t('channel.buy'), value: 'BUY' }, { label: t('channel.sell'), value: 'SELL' }, { label: t('channel.both'), value: 'BOTH' }]} /></Form.Item>
          <Form.Item name="website" label={t('channel.website')}><Input /></Form.Item>
          <Form.Item name="contact" label={t('channel.contact')}><Input /></Form.Item>
          <Form.Item name="notes" label={t('collection.notes')}><Input.TextArea /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Channels;
