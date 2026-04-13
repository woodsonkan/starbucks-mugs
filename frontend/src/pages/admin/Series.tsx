import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getSeries, createSeries, updateSeries, deleteSeries } from '../../services/api';

const AdminSeries = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try { const res = await getSeries(); setData(res.data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingId) { await updateSeries(editingId, values); message.success('Updated'); }
      else { await createSeries(values); message.success('Added'); }
      setModalOpen(false);
      loadData();
    } catch (error) { message.error('Failed'); }
  };

  const handleEdit = (record: any) => { setEditingId(record.id); form.setFieldsValue(record); setModalOpen(true); };
  const handleDelete = async (id: string) => { try { await deleteSeries(id); message.success('Deleted'); loadData(); } catch (error) { message.error('Failed'); } };

  const columns = [
    { title: t('series.name'), dataIndex: 'nameCn', key: 'name' },
    { title: t('series.code'), dataIndex: 'code', key: 'code' },
    { title: t('series.description'), dataIndex: 'descriptionCn', key: 'desc' },
    { title: t('common.actions'), key: 'actions', render: (_: any, r: any) => (
      <Space><Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)} /><Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)} /></Space>
    )},
  ];

  return (
    <div>
      <h1>{t('nav.series')}</h1>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingId(null); form.resetFields(); setModalOpen(true); }} style={{ marginBottom: 16 }}>{t('common.add')}</Button>
      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" />
      <Modal title={editingId ? t('common.edit') : t('common.add')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={form.submit} okText={t('common.confirm')} cancelText={t('common.cancel')}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="nameCn" label="Name (CN)" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="nameEn" label="Name (EN)"><Input /></Form.Item>
          <Form.Item name="code" label={t('series.code')} rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="descriptionCn" label="Description (CN)"><Input.TextArea /></Form.Item>
          <Form.Item name="descriptionEn" label="Description (EN)"><Input.TextArea /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminSeries;
