import { useState } from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { useTranslation } from 'react-i18next';
import { changePassword } from '../services/api';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  targetUserId?: string;
  targetUsername?: string;
  isAdminChange?: boolean;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  open,
  onClose,
  targetUserId,
  targetUsername,
  isAdminChange = false,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values: { currentPassword?: string; newPassword: string; confirmPassword: string }) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error(t('auth.passwordMismatch'));
      return;
    }

    if (values.newPassword.length < 6) {
      message.error(t('auth.passwordMinLength'));
      return;
    }

    setLoading(true);
    try {
      await changePassword({
        userId: targetUserId,
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success(t('auth.passwordChanged'));
      form.resetFields();
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.error || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isAdminChange ? `${t('auth.changePasswordFor')} ${targetUsername}` : t('auth.changePassword')}
      open={open}
      onCancel={onClose}
      footer={null}
      width={400}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {!isAdminChange && (
          <Form.Item
            name="currentPassword"
            label={t('auth.currentPassword')}
            rules={[{ required: true, message: t('auth.currentPasswordRequired') }]}
          >
            <Input.Password />
          </Form.Item>
        )}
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
          <Button onClick={onClose} style={{ marginRight: 8 }}>
            {t('common.cancel')}
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {t('common.save')}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ChangePasswordModal;
