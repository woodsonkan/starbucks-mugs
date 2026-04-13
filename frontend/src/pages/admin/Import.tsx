import { useState } from 'react';
import { Card, Upload, Button, Table, message, Space, Alert, Tabs } from 'antd';
import { UploadOutlined, InboxOutlined, GlobalOutlined, CoffeeOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { importMugs, previewImport, importGeo } from '../../services/api';

const { Dragger } = Upload;

const AdminImport = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [importResult, setImportResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('mugs');

  // Mug import handlers
  const handleMugFile = async (file: File) => {
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const data = Array.isArray(json) ? json : json.mugs || [];
      setTotalCount(data.length);
      
      const res = await previewImport(data, 10);
      setPreviewData(res.data.preview);
      message.success('File loaded successfully');
    } catch (error) {
      message.error('Failed to parse JSON file');
    }
    return false;
  };

  const handleMugImport = async () => {
    setLoading(true);
    setImportResult(null);
    try {
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (!input?.files?.[0]) {
        message.error('Please select a file first');
        setLoading(false);
        return;
      }
      const file = input.files[0];
      const text = await file.text();
      const json = JSON.parse(text);
      const data = Array.isArray(json) ? json : json.mugs || [];

      const res = await importMugs(data, 'upsert');
      setImportResult(res.data);
      message.success('Import completed');
    } catch (error: any) {
      message.error(error.response?.data?.error || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  // Geo import handlers
  const [geoData, setGeoData] = useState<any>({ countries: [], cities: [] });
  const [geoPreview, setGeoPreview] = useState<any[]>([]);

  const handleGeoFile = async (file: File) => {
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      
      const countries = json.countries || [];
      const cities = json.cities || [];
      
      setGeoData({ countries, cities });
      setTotalCount(countries.length + cities.length);
      setGeoPreview([...countries.slice(0, 5).map((c: any) => ({ type: 'Country', ...c })), 
                     ...cities.slice(0, 5).map((c: any) => ({ type: 'City', ...c }))]);
      message.success('Geo file loaded successfully');
    } catch (error) {
      message.error('Failed to parse JSON file');
    }
    return false;
  };

  const handleGeoImport = async () => {
    setLoading(true);
    setImportResult(null);
    try {
      console.log('Importing geo data:', geoData);
      const res = await importGeo(geoData);
      console.log('Import result:', res.data);
      setImportResult({ success: res.data.success, failed: 0 });
      message.success('Geo import completed');
    } catch (error: any) {
      console.error('Geo import error:', error);
      message.error(error.response?.data?.error || error.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  const mugColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'City', dataIndex: 'city', key: 'city' },
    { title: 'Country', dataIndex: 'country', key: 'country' },
    { title: 'Edition/Series', dataIndex: 'edition', key: 'edition' },
    { title: 'Image', dataIndex: 'image_url', key: 'image', render: (v: string) => v ? '✓' : '-' },
  ];

  const geoColumns = [
    { title: 'Type', dataIndex: 'type', key: 'type', render: (s: string) => s === 'Country' ? '🌍 Country' : '🏙️ City' },
    { title: 'Name (CN)', dataIndex: 'name_cn', key: 'name_cn' },
    { title: 'Name (EN)', dataIndex: 'name_en', key: 'name_en' },
    { title: 'Code', dataIndex: 'code', key: 'code' },
  ];

  const items = [
    {
      key: 'mugs',
      label: <><CoffeeOutlined /> 杯子数据导入</>,
      children: (
        <>
          <Card style={{ marginBottom: 16 }}>
            <Dragger beforeUpload={handleMugFile} showUploadList={false} accept=".json">
              <p className="ant-upload-drag-icon"><InboxOutlined /></p>
              <p className="ant-upload-text">{t('import.dragDrop')}</p>
              <p className="ant-upload-hint">支持 JSON 格式的文件</p>
            </Dragger>
          </Card>

          {totalCount > 0 && activeTab === 'mugs' && (
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <Alert message={`Ready to import ${totalCount} records`} type="info" />
              
              <Button type="primary" size="large" icon={<UploadOutlined />} onClick={handleMugImport} loading={loading}>
                {loading ? t('import.importing') : t('import.startImport')}
              </Button>

              <Card title={t('import.preview')}>
                <Table columns={mugColumns} dataSource={previewData} rowKey={(_, i) => i!} pagination={false} size="small" />
              </Card>
            </Space>
          )}
        </>
      ),
    },
    {
      key: 'geo',
      label: <><GlobalOutlined /> 地理数据导入</>,
      children: (
        <>
          <Card style={{ marginBottom: 16 }}>
            <Dragger beforeUpload={handleGeoFile} showUploadList={false} accept=".json">
              <p className="ant-upload-drag-icon"><GlobalOutlined /></p>
              <p className="ant-upload-text">{t('import.dragDrop')}</p>
              <p className="ant-upload-hint">支持包含 countries 和 cities 数组的 JSON 文件</p>
            </Dragger>
          </Card>

          {totalCount > 0 && activeTab === 'geo' && (
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <Alert message={`Ready to import ${totalCount} geographic records`} type="info" />
              
              <Button type="primary" size="large" icon={<UploadOutlined />} onClick={handleGeoImport} loading={loading}>
                {loading ? t('import.importing') : t('import.startImport')}
              </Button>

              <Card title={t('import.preview')}>
                <Table columns={geoColumns} dataSource={geoPreview} rowKey={(_, i) => i!} pagination={false} size="small" />
              </Card>
            </Space>
          )}
        </>
      ),
    },
  ];

  return (
    <div>
      <h1>{t('import.title')}</h1>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} />

      {importResult && (
        <Card style={{ marginTop: 16 }}>
          <Alert 
            message={`Import Result: ${importResult.success} succeeded, ${importResult.failed || 0} failed`} 
            type={(importResult.failed || 0) > 0 ? 'warning' : 'success'} 
          />
          {importResult.errors?.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4>Errors:</h4>
              {importResult.errors.map((err: string, i: number) => <div key={i}>{err}</div>)}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default AdminImport;
