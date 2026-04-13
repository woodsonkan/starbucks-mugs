import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, InputNumber, Switch, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getMugs, createMug, updateMug, deleteMug, getSeries, getCities } from '../../services/api';

const AdminMugs = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [series, setSeries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  useEffect(() => { loadData(); loadOptions(); }, []);

  const loadData = async () => {
    setLoading(true);
    try { const res = await getMugs({ limit: 100 }); setData(res.data.data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const loadOptions = async () => {
    try { const [sRes, cRes] = await Promise.all([getSeries(), getCities()]); setSeries(sRes.data); setCities(cRes.data); }
    catch (error) { console.error(error); }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingId) { await updateMug(editingId, values); message.success('Updated'); }
      else { await createMug(values); message.success('Added'); }
      setModalOpen(false);
      loadData();
    } catch (error) { message.error('Failed'); }
  };

  const handleEdit = (record: any) => { setEditingId(record.id); form.setFieldsValue(record); setModalOpen(true); };
  const handleDelete = async (id: string) => { try { await deleteMug(id); message.success('Deleted'); loadData(); } catch (error) { message.error('Failed'); } };

  const columns = [
    { title: t('mugs.name'), dataIndex: 'nameCn', key: 'name' },
    { title: t('mugs.series'), dataIndex: ['series', 'nameCn'], key: 'series' },
    { title: t('mugs.city'), dataIndex: ['city', 'nameCn'], key: 'city' },
    { title: t('mugs.estimatedValue'), dataIndex: 'estimatedValue', key: 'value' },
    { title: t('common.actions'), key: 'actions', render: (_: any, r: any) => (
      <Space><Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)} /><Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)} /></Space>
    )},
  ];

  return (
    <div>
      <h1>{t('nav.mugManage')}</h1>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingId(null); form.resetFields(); setModalOpen(true); }} style={{ marginBottom: 16 }}>{t('common.add')}</Button>
      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" />
      <Modal title={editingId ? t('common.edit') : t('common.add')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={form.submit} okText={t('common.confirm')} cancelText={t('common.cancel')} width={600}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="nameCn" label="Name (CN)" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="nameEn" label="Name (EN)"><Input /></Form.Item>
          <Form.Item name="cityId" label={t('mugs.city')} rules={[{ required: true }]}><Select options={cities.map(c => ({ label: c.nameCn, value: c.id }))} showSearch /></Form.Item>
          <Form.Item name="seriesId" label={t('mugs.series')} rules={[{ required: true }]}><Select options={series.map(s => ({ label: s.nameCn, value: s.id }))} /></Form.Item>
          <Form.Item name="imageUrl" label={t('mugs.image')}><Input /></Form.Item>
          <Form.Item name="estimatedValue" label={t('mugs.estimatedValue')}><InputNumber min={0} precision={2} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="isLimited" label="Limited" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name="descriptionCn" label={t('mugs.description')}><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminMugs;
