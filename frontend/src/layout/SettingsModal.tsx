import { useEffect, useState } from 'react';
import { useTranslate } from '@refinedev/core';
import { App, Checkbox, Form, Input, Modal } from 'antd';
import { authProvider } from '../providers';
import { useAppStatusContext } from '../useAppStatus';
import { locale } from '../i18n';
import manifest from '../../app-manifest.json';

const DEFAULT_DESCRIPTION = manifest.description[locale];

type Settings = { name: string; description?: string; requireLogin: boolean };

// Settings of the app, kept by its backend, which checks that the user is an admin of the group
const SettingsModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const translate = useTranslate();
  const { status, setStatus } = useAppStatusContext();
  const { message } = App.useApp();
  const [form] = Form.useForm<Settings>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        name: status?.name ?? manifest.name,
        description: status?.description ?? DEFAULT_DESCRIPTION,
        requireLogin: status?.requireLogin ?? true
      });
    }
  }, [open, status, form]);

  const save = async (values: Settings) => {
    setSaving(true);
    try {
      const description = values.description?.trim();
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authProvider.getSession()?.token}`
        },
        body: JSON.stringify({
          ...values,
          // The manifest has translations of the default description
          description: description && description !== DEFAULT_DESCRIPTION ? description : null
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setStatus(json);
      onClose();
    } catch (e) {
      message.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={translate('app.layout.settings')}
      okText={translate('buttons.save')}
      cancelText={translate('buttons.cancel')}
      confirmLoading={saving}
      onOk={() => form.submit()}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" onFinish={save}>
        <Form.Item name="name" label={translate('app.common.name')} rules={[{ required: true, whitespace: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="description" label={translate('app.common.description')}>
          <Input.TextArea autoSize={{ minRows: 2 }} />
        </Form.Item>
        <Form.Item name="requireLogin" valuePropName="checked" extra={translate('app.settings.requireLoginHelp')}>
          <Checkbox>{translate('app.settings.requireLogin')}</Checkbox>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default SettingsModal;
