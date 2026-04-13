import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, InputNumber, Radio, Upload, Button, Card, Divider, message } from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { addCollection, getChannels, createChannel, getMugs, addTransaction, uploadFile } from '../services/api';
import dayjs from 'dayjs';

const { Dragger } = Upload;

interface MugData {
  id: string;
  nameCn?: string;
  nameEn?: string;
  imageUrl?: string;
  localImageUrl?: string;
  series?: { nameCn?: string; nameEn?: string; color?: string };
  city?: { nameCn?: string; nameEn?: string; country?: { nameCn?: string; nameEn?: string } };
  price?: number;
  currency?: string;
}

interface AddCollectionModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  mug: MugData | null;
}

const getLocalImageUrl = (localImageUrl?: string | null) => {
  if (!localImageUrl) return null;
  const filename = localImageUrl.split('/').pop()?.split('\\').pop();
  return filename ? `/mug-images/${filename}` : null;
};

const AddCollectionModal: React.FC<AddCollectionModalProps> = ({ open, onCancel, onSuccess, mug }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [channelForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [channels, setChannels] = useState<any[]>([]);
  const [channelModalOpen, setChannelModalOpen] = useState(false);
  const [receiptFile, setReceiptFile] = useState<any>(null);
  const [mugOptions, setMugOptions] = useState<any[]>([]);
  const [selectedMug, setSelectedMug] = useState<MugData | null>(null);
  const [useExistingMug, setUseExistingMug] = useState(true);

  useEffect(() => {
    if (open) {
      loadChannels();
      if (mug) {
        setSelectedMug(mug);
        setUseExistingMug(true);
      } else {
        setUseExistingMug(false);
        setSelectedMug(null);
        loadMugs('');
      }
    }
  }, [open, mug]);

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
    if (mugData) {
      setSelectedMug(mugData);
    }
  };

  const handleCreateChannel = async () => {
    try {
      const values = channelForm.getFieldsValue();
      const res = await createChannel(values);
      message.success(t('common.success'));
      loadChannels();
      form.setFieldValue('channelId', res.data.id);
      setChannelModalOpen(false);
      channelForm.resetFields();
    } catch (error) {
      message.error(t('common.error'));
    }
  };

  const handleAmountChange = (value: number | null) => {
    form.setFieldValue('purchasePrice', value);
    form.setFieldValue('currentValue', value);
  };

  const handleSubmit = async () => {
    try {
      if (!selectedMug?.id) {
        message.error('请先选择一个杯子');
        return;
      }
      
      const collectionData = await form.validateFields();
      setLoading(true);

      let photoPath = '';

      if (receiptFile) {
        try {
          const formData = new FormData();
          formData.append('file', receiptFile);
          const uploadRes = await uploadFile(formData);
          photoPath = uploadRes.data.path;
        } catch (uploadError) {
          console.error('Upload failed:', uploadError);
          message.warning(t('collection.uploadFailed'));
        }
      }

      const collectionPayload = {
        mugId: selectedMug.id,
        quantity: collectionData.quantity || 1,
        acquisitionDate: collectionData.acquisitionDate?.format('YYYY-MM-DD'),
        acquisitionChannel: collectionData.channelId ? channels.find(c => c.id === collectionData.channelId)?.name : '',
        purchasePrice: collectionData.purchasePrice,
        currentValue: collectionData.currentValue,
        condition: collectionData.condition,
        status: 'OWNED',
        notes: collectionData.notes,
        photoPath,
      };

      console.log('Submitting collection:', collectionPayload);
      const collectionRes = await addCollection(collectionPayload);

      const transactionPayload = {
        mugId: selectedMug.id,
        channelId: collectionData.channelId,
        type: 'BUY',
        date: collectionData.acquisitionDate ? collectionData.acquisitionDate.toISOString() : new Date().toISOString(),
        amount: collectionData.purchasePrice,
        currency: collectionData.currency || 'CNY',
        fees: collectionData.fees || 0,
        notes: collectionData.notes,
      };

      console.log('Submitting transaction:', transactionPayload);
      await addTransaction(transactionPayload);

      const qty = collectionRes.data?.quantity || collectionData.quantity || 1;
      message.success(`${t('collection.addSuccess')} ${t('collection.quantity')}: ${qty}`);
      form.resetFields();
      setReceiptFile(null);
      setSelectedMug(null);
      onSuccess();
    } catch (error: any) {
      console.error('Submit error:', error);
      if (error.errorFields) {
        return;
      }
      message.error(error.response?.data?.error || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setReceiptFile(null);
    setSelectedMug(null);
    onCancel();
  };

  const renderMugPreview = () => {
    if (!selectedMug) return null;

    return (
      <Card 
        size="small" 
        style={{ 
          background: '#f5f5f5', 
          border: '1px solid #d9d9d9',
          marginBottom: 16
        }}
      >
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {getLocalImageUrl(selectedMug.localImageUrl) || selectedMug.imageUrl ? (
            <img 
              src={getLocalImageUrl(selectedMug.localImageUrl) || selectedMug.imageUrl || ''} 
              alt={selectedMug.nameCn || selectedMug.nameEn}
              style={{ width: 60, height: 60, objectFit: 'contain', borderRadius: 4, background: '#fff' }} 
            />
          ) : (
            <div style={{ width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 4, fontSize: 24 }}>☕</div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', fontSize: 14 }}>{selectedMug.nameCn || selectedMug.nameEn}</div>
            {selectedMug.nameEn && <div style={{ color: '#666', fontSize: 12 }}>{selectedMug.nameEn}</div>}
            <div style={{ color: '#888', fontSize: 12, marginTop: 4 }}>
              {selectedMug.city?.nameCn || selectedMug.city?.nameEn || ''} - {selectedMug.city?.country?.nameCn || selectedMug.city?.country?.nameEn || ''}
            </div>
            {selectedMug.series && (
              <div style={{ marginTop: 4 }}>
                <span style={{ 
                  background: selectedMug.series.color || '#fa8c16', 
                  color: '#fff', 
                  padding: '2px 8px', 
                  borderRadius: 4, 
                  fontSize: 11 
                }}>
                  {selectedMug.series.nameCn || selectedMug.series.nameEn}
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <>
      <Modal
        title={t('collection.addModalTitle')}
        open={open}
        onCancel={handleCancel}
        width={720}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            {t('common.cancel')}
          </Button>,
          <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
            {t('common.confirm')}
          </Button>,
        ]}
        destroyOnClose
      >
        <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: 8 }}>
          {!mug && (
            <div style={{ marginBottom: 16 }}>
              <Radio.Group 
                value={useExistingMug} 
                onChange={(e) => {
                  setUseExistingMug(e.target.value);
                  if (!e.target.value) {
                    loadMugs('');
                  }
                }}
              >
                <Radio.Button value={false}>{t('collection.selectExisting')}</Radio.Button>
                <Radio.Button value={true}>{t('collection.fromBrowse')}</Radio.Button>
              </Radio.Group>
            </div>
          )}

          {!useExistingMug && !mug && (
            <Form.Item label={t('mugs.name')} style={{ marginBottom: 8 }}>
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

          <Divider>{t('collection.transactionInfo')}</Divider>

          <Form form={form} layout="vertical">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Form.Item 
                name="acquisitionDate" 
                label={t('collection.transactionDate')}
                initialValue={dayjs()}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item 
                name="channelId" 
                label={t('collection.channel')}
              >
                <Select
                  placeholder={t('collection.selectChannel')}
                  allowClear
                  options={channels.map(c => ({ label: c.name, value: c.id }))}
                  dropdownRender={(menu) => (
                    <>
                      {menu}
                      <Divider style={{ margin: '8px 0' }} />
                      <Button 
                        type="link" 
                        icon={<PlusOutlined />} 
                        onClick={() => setChannelModalOpen(true)}
                        style={{ padding: '4px 12px', height: 'auto' }}
                      >
                        {t('collection.createChannel')}
                      </Button>
                    </>
                  )}
                />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
              <Form.Item 
                name="quantity" 
                label={t('collection.quantity')}
                initialValue={1}
                rules={[{ required: true, message: t('common.required') }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item 
                name="purchasePrice" 
                label={t('collection.transactionAmount')}
                rules={[{ required: true, message: t('common.required') }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  min={0} 
                  precision={2}
                  placeholder="0.00"
                  onChange={handleAmountChange}
                />
              </Form.Item>

              <Form.Item 
                name="currency" 
                label={t('collection.currency')}
                initialValue="CNY"
              >
                <Select
                  options={[
                    { label: 'CNY (¥)', value: 'CNY' },
                    { label: 'USD ($)', value: 'USD' },
                    { label: 'EUR (€)', value: 'EUR' },
                    { label: 'JPY (¥)', value: 'JPY' },
                    { label: 'KRW (₩)', value: 'KRW' },
                    { label: 'HKD ($)', value: 'HKD' },
                    { label: 'TWD ($)', value: 'TWD' },
                  ]}
                />
              </Form.Item>

              <Form.Item 
                name="fees" 
                label={t('collection.fees')}
                initialValue={0}
              >
                <InputNumber style={{ width: '100%' }} min={0} precision={2} placeholder="0.00" />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Form.Item 
                name="condition" 
                label={t('collection.condition')}
                initialValue="NEW"
              >
                <Radio.Group>
                  <Radio value="NEW">{t('collection.new')}</Radio>
                  <Radio value="USED">{t('collection.used')}</Radio>
                </Radio.Group>
              </Form.Item>

              <Form.Item 
                name="currentValue" 
                label={t('collection.currentValue')}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  min={0} 
                  precision={2} 
                  placeholder={t('collection.currentValuePlaceholder')}
                />
              </Form.Item>
            </div>

            <Form.Item name="notes" label={t('collection.notes')}>
              <Input.TextArea rows={2} placeholder={t('collection.notesPlaceholder')} />
            </Form.Item>
          </Form>

          <Divider>{t('collection.receiptImage')}</Divider>

          <Dragger
            accept="image/*,.pdf"
            beforeUpload={(file) => {
              setReceiptFile(file);
              return false;
            }}
            onRemove={() => setReceiptFile(null)}
            fileList={receiptFile ? [{ uid: '-1', name: receiptFile.name, status: 'done', originFileObj: receiptFile }] : []}
            maxCount={1}
          >
            <p className="ant-upload-drag-icon">
              <UploadOutlined />
            </p>
            <p className="ant-upload-text">{t('collection.uploadTip')}</p>
            <p className="ant-upload-hint">{t('collection.uploadHint')}</p>
          </Dragger>
        </div>
      </Modal>

      <Modal
        title={t('collection.createChannel')}
        open={channelModalOpen}
        onCancel={() => setChannelModalOpen(false)}
        onOk={handleCreateChannel}
        okText={t('common.confirm')}
        cancelText={t('common.cancel')}
      >
        <Form form={channelForm} layout="vertical">
          <Form.Item name="name" label={t('channel.name')} rules={[{ required: true }]}>
            <Input placeholder={t('channel.namePlaceholder')} />
          </Form.Item>
          <Form.Item name="type" label={t('channel.type')} initialValue="BOTH">
            <Select
              options={[
                { label: t('channel.buy'), value: 'BUY' },
                { label: t('channel.sell'), value: 'SELL' },
                { label: t('channel.both'), value: 'BOTH' },
              ]}
            />
          </Form.Item>
          <Form.Item name="website" label={t('channel.website')}>
            <Input placeholder="https://" />
          </Form.Item>
          <Form.Item name="contact" label={t('channel.contact')}>
            <Input placeholder={t('channel.contactPlaceholder')} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default AddCollectionModal;
