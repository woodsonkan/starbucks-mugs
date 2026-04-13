import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, message } from 'antd';
import { useTranslation } from 'react-i18next';
import { getAllUsers, updateUserRole, changePassword } from '../../services/api';
import { KeyOutlined } from '@ant-design/icons';

const AdminUsers = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try { const res = await getAllUsers(); setData(res.data); }
    catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (values: any) => {
    try {
      await updateUserRole(values.userId, values.role);
      message.success('Updated');
      setModalOpen(false);
      loadData();
    } catch (error) { message.error('Failed'); }
  };

  const handlePasswordChange = async (values: { newPassword: string; confirmPassword: string }) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error(t('auth.passwordMismatch'));
      return;
    }
    try {
      await changePassword({
        userId: selectedUser?.id,
        newPassword: values.newPassword,
      });
      message.success(t('auth.passwordChanged'));
      setPasswordModalOpen(false);
      passwordForm.resetFields();
    } catch (error: any) {
      message.error(error.response?.data?.error || t('common.error'));
    }
  };

  const openPasswordModal = (user: any) => {
    setSelectedUser(user);
    passwordForm.resetFields();
    setPasswordModalOpen(true);
  };

  const columns = [
    { title: t('auth.username'), dataIndex: 'username', key: 'username' },
    { title: t('auth.email'), dataIndex: 'email', key: 'email' },
    { title: t('admin.role'), dataIndex: 'role', key: 'role' },
    { title: t('common.actions'), key: 'actions', render: (_: any, r: any) => (
      <Space>
        <Button size="small" onClick={() => { form.setFieldsValue(r); setModalOpen(true); }}>{t('common.edit')}</Button>
        <Button size="small" icon={<KeyOutlined />} onClick={() => openPasswordModal(r)}>{t('auth.changePassword')}</Button>
      </Space>
    )},
  ];

  return (
    <div>
      <h1>{t('nav.users')}</h1>
      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" />
      <Modal title={t('common.edit')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={form.submit} okText={t('common.confirm')} cancelText={t('common.cancel')}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="userId" hidden><Input /></Form.Item>
          <Form.Item name="role" label={t('admin.role')}>
            <Select options={[{ label: t('admin.admin'), value: 'ADMIN' }, { label: t('admin.user'), value: 'USER' }]} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={`${t('auth.changePassword')} - ${selectedUser?.username}`}
        open={passwordModalOpen}
        onCancel={() => setPasswordModalOpen(false)}
        footer={null}
      >
        <Form form={passwordForm} layout="vertical" onFinish={handlePasswordChange}>
          <Form.Item
            name="newPassword"
            label={t('auth.newPassword')}
            rules={[{ required: true, message: t('auth.newPasswordRequired') }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label={t('auth.confirmPassword')}
            rules={[{ required: true, message: t('auth.confirmPasswordRequired') }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setPasswordModalOpen(false)} style={{ marginRight: 8 }}>
              {t('common.cancel')}
            </Button>
            <Button type="primary" htmlType="submit">
              {t('common.save')}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminUsers;
