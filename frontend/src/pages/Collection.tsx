import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, DatePicker, InputNumber, Tag, message, Image, Card, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { getMyCollections, addCollection, updateCollection, deleteCollection, getChannels, getMugs } from '../services/api';
import dayjs from 'dayjs';

const getLocalImageUrl = (localImageUrl?: string | null) => {
  if (!localImageUrl) return null;
  const filename = localImageUrl.split('/').pop()?.split('\\').pop();
  return filename ? `/mug-images/${filename}` : null;
};

const Collection = () => {
  const { t } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState<any>(null);
  const [form] = Form.useForm();
  const [mugOptions, setMugOptions] = useState<any[]>([]);
  const [selectedMug, setSelectedMug] = useState<any>(null);

  useEffect(() => {
    loadData();
    loadChannels();
  }, []);

  useEffect(() => {
    if (modalOpen && !editingId) {
      loadMugs('');
    }
  }, [modalOpen, editingId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getMyCollections();
      setData(res.data.data);
    } catch (error) {
      console.error('Failed to load:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChannels = async () => {
    try {
      const res = await getChannels();
      setChannels(res.data);
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  };

  const loadMugs = async (q: string) => {
    try {
      const res = await getMugs({ search: q, limit: 50 });
      const options = res.data.data.map((m: any) => ({
        label: `${m.nameCn || m.nameEn} - ${m.city?.nameCn || m.city?.nameEn || ''}`,
        value: m.id,
        data: m,
      }));
      setMugOptions(options);
    } catch (error) {
      console.error('Failed to load mugs:', error);
    }
  };

  const handleMugSelect = (mugId: string) => {
    const mugData = mugOptions.find(o => o.value === mugId)?.data;
    setSelectedMug(mugData);
  };

  const handleAdd = () => {
    setEditingId(null);
    form.resetFields();
    setSelectedMug(null);
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    setSelectedMug(record.mug);
    form.setFieldsValue({
      ...record,
      mugId: record.mugId,
      acquisitionDate: record.acquisitionDate ? dayjs(record.acquisitionDate) : null,
    });
    setModalOpen(true);
  };

  const handleView = (record: any) => {
    setViewRecord(record);
    setViewModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCollection(id);
      message.success(t('common.success'));
      loadData();
    } catch (error) {
      message.error(t('common.error'));
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        ...values,
        mugId: values.mugId || selectedMug?.id,
        acquisitionDate: values.acquisitionDate?.format('YYYY-MM-DD'),
      };
      if (editingId) {
        await updateCollection(editingId, payload);
        message.success(t('common.success'));
      } else {
        await addCollection(payload);
        message.success(t('common.success'));
      }
      setModalOpen(false);
      loadData();
    } catch (error: any) {
      if (error.response?.data?.error === 'Mug already in collection') {
        message.error(t('collection.alreadyExists'));
      } else {
        message.error(t('common.error'));
      }
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedMug(null);
    form.resetFields();
  };

  const columns = [
    {
      title: t('mugs.image'),
      key: 'image',
      width: 60,
      render: (_: any, record: any) => (
        record.mug?.localImageUrl || record.mug?.imageUrl ? (
          <Image 
            src={getLocalImageUrl(record.mug?.localImageUrl) || record.mug?.imageUrl}
            width={40}
            height={40}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            preview={false}
          />
        ) : (
          <div style={{ width: 40, height: 40, background: '#f5f5f5', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>☕</div>
        )
      ),
    },
    { title: t('mugs.name'), key: 'name', render: (_: any, record: any) => (
      <div style={{ maxWidth: isMobile ? 120 : 'auto', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        <div style={{ fontWeight: 'bold', fontSize: isMobile ? 12 : 14 }}>{record.mug?.nameCn || record.mug?.nameEn || '-'}</div>
        {record.mug?.nameEn && !isMobile && <div style={{ color: '#999', fontSize: 12 }}>{record.mug?.nameEn}</div>}
      </div>
    )},
    ...(isMobile ? [] : [
      { title: t('mugs.series'), dataIndex: ['mug', 'series', 'nameCn'], key: 'series', render: (_: any, record: any) => record.mug?.series?.nameCn || record.mug?.series?.nameEn || '-', width: 100 },
      { title: t('geo.city'), dataIndex: ['mug', 'city', 'nameCn'], key: 'city', render: (_: any, record: any) => record.mug?.city?.nameCn || record.mug?.city?.nameEn || '-', width: 100 },
      { title: t('collection.purchasePrice'), dataIndex: 'purchasePrice', key: 'price', render: (v: number) => v ? `¥${v}` : '-', width: 90 },
      { title: t('collection.currentValue'), dataIndex: 'currentValue', key: 'value', render: (v: number) => v ? `¥${v}` : '-', width: 90 },
    ] as any),
    { title: t('collection.condition'), dataIndex: 'condition', key: 'condition', render: (s: string) => t(`collection.${s.toLowerCase()}`), width: 60 },
    { title: t('collection.status'), dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'OWNED' ? 'green' : s === 'WANT' ? 'blue' : 'red'} style={{ fontSize: 10 }}>{t(`collection.${s.toLowerCase()}`)}</Tag>, width: 70 },
    { title: t('collection.quantity'), dataIndex: 'quantity', key: 'quantity', width: 60, render: (q: number) => q || 1 },
    {
      title: t('common.actions'),
      key: 'actions',
      width: isMobile ? 100 : 150,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  const renderMugPreview = () => {
    if (!selectedMug) return null;
    return (
      <Card size="small" style={{ background: '#f5f5f5', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {selectedMug.localImageUrl || selectedMug.imageUrl ? (
            <Image 
              src={getLocalImageUrl(selectedMug.localImageUrl) || selectedMug.imageUrl}
              width={60}
              height={60}
              style={{ objectFit: 'contain', background: '#fff', borderRadius: 4 }}
              preview={false}
            />
          ) : (
            <div style={{ width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 4, fontSize: 24 }}>☕</div>
          )}
          <div>
            <div style={{ fontWeight: 'bold' }}>{selectedMug.nameCn || selectedMug.nameEn}</div>
            {selectedMug.nameEn && <div style={{ color: '#666', fontSize: 12 }}>{selectedMug.nameEn}</div>}
            <div style={{ color: '#888', fontSize: 12, marginTop: 4 }}>
              {selectedMug.city?.nameCn || selectedMug.city?.nameEn || ''} - {selectedMug.city?.country?.nameCn || selectedMug.city?.country?.nameEn || ''}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div>
      <h1 style={{ fontSize: isMobile ? 20 : 24, marginBottom: 16 }}>{t('collection.title')}</h1>
      <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} style={{ marginBottom: 16 }}>
        {t('common.add')}
      </Button>
      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" scroll={{ x: 'max-content' }} />

      <Modal
        title={editingId ? t('common.edit') : t('common.add')}
        open={modalOpen}
        onCancel={handleModalClose}
        onOk={form.submit}
        okText={t('common.confirm')}
        cancelText={t('common.cancel')}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {!editingId && (
            <Form.Item name="mugId" label={t('mugs.name')} rules={[{ required: true }]}>
              <Select
                showSearch
                placeholder={t('common.search')}
                value={selectedMug?.id}
                onChange={handleMugSelect}
                onSearch={(value) => loadMugs(value)}
                filterOption={false}
                options={mugOptions}
                labelInValue
                style={{ width: '100%' }}
              />
            </Form.Item>
          )}
          {renderMugPreview()}
          <Form.Item name="acquisitionDate" label={t('collection.acquisitionDate')}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="acquisitionChannel" label={t('collection.acquisitionChannel')}>
            <Select options={channels.map((c) => ({ label: c.name, value: c.name }))} allowClear />
          </Form.Item>
          <Form.Item name="purchasePrice" label={t('collection.purchasePrice')}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="currentValue" label={t('collection.currentValue')}>
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="condition" label={t('collection.condition')}>
            <Select options={[{ label: t('collection.new'), value: 'NEW' }, { label: t('collection.used'), value: 'USED' }]} />
          </Form.Item>
          <Form.Item name="status" label={t('collection.status')}>
            <Select options={[{ label: t('collection.owned'), value: 'OWNED' }, { label: t('collection.want'), value: 'WANT' }]} />
          </Form.Item>
          <Form.Item name="notes" label={t('collection.notes')}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={viewRecord?.mug?.nameCn || viewRecord?.mug?.nameEn || t('mugs.name')}
        open={viewModalOpen}
        onCancel={() => setViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalOpen(false)}>{t('common.cancel')}</Button>,
        ]}
        width={700}
      >
        {viewRecord && (
          <div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              {viewRecord.mug?.localImageUrl || viewRecord.mug?.imageUrl ? (
                <Image 
                  src={getLocalImageUrl(viewRecord.mug?.localImageUrl) || viewRecord.mug?.imageUrl}
                  width={200}
                  height={200}
                  style={{ objectFit: 'contain', background: '#f5f5f5', borderRadius: 8 }}
                />
              ) : (
                <div style={{ width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', borderRadius: 8, fontSize: 64 }}>☕</div>
              )}
              <div style={{ flex: 1 }}>
                <h2>{viewRecord.mug?.nameCn || viewRecord.mug?.nameEn}</h2>
                {viewRecord.mug?.nameEn && <p style={{ color: '#666' }}>{viewRecord.mug?.nameEn}</p>}
                <p><strong>{t('mugs.series')}:</strong> {viewRecord.mug?.series?.nameCn || viewRecord.mug?.series?.nameEn || '-'}</p>
                <p><strong>{t('geo.city')}:</strong> {viewRecord.mug?.city?.nameCn || viewRecord.mug?.city?.nameEn || '-'} - {viewRecord.mug?.city?.country?.nameCn || viewRecord.mug?.city?.country?.nameEn || '-'}</p>
                <p><strong>{t('collection.condition')}:</strong> {t(`collection.${viewRecord.condition?.toLowerCase()}`)}</p>
                <p><strong>{t('collection.status')}:</strong> <Tag color={viewRecord.status === 'OWNED' ? 'green' : viewRecord.status === 'WANT' ? 'blue' : 'red'}>{t(`collection.${viewRecord.status?.toLowerCase()}`)}</Tag></p>
                <p><strong>{t('collection.quantity')}:</strong> {viewRecord.quantity || 1}</p>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
              <Row gutter={[16, 8]}>
                <Col span={8}><strong>{t('collection.purchasePrice')}:</strong> {viewRecord.purchasePrice ? `¥${viewRecord.purchasePrice}` : '-'}</Col>
                <Col span={8}><strong>{t('collection.currentValue')}:</strong> {viewRecord.currentValue ? `¥${viewRecord.currentValue}` : '-'}</Col>
                <Col span={8}><strong>{t('collection.acquisitionDate')}:</strong> {viewRecord.acquisitionDate || '-'}</Col>
              </Row>
              <Row gutter={[16, 8]} style={{ marginTop: 8 }}>
                <Col span={8}><strong>{t('collection.acquisitionChannel')}:</strong> {viewRecord.acquisitionChannel || '-'}</Col>
                <Col span={16}><strong>{t('collection.notes')}:</strong> {viewRecord.notes || '-'}</Col>
              </Row>
              {viewRecord.photoPath && (
                <div style={{ marginTop: 16 }}>
                  <strong>{t('collection.receiptImage')}:</strong>
                  <div style={{ marginTop: 8 }}>
                    <Image 
                      src={viewRecord.photoPath}
                      style={{ maxWidth: '100%', maxHeight: 300, borderRadius: 8 }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Collection;
