import { useTranslate } from '@refinedev/core';
import { Button, Form, Input } from 'antd';
import { ExportOutlined } from '@ant-design/icons';

// Link to the record on another tool (pad, cloud, forum...), as the "view source" button of OrganiGraph
export const WebPageInput = ({ name }: { name: string }) => {
  const translate = useTranslate();
  return (
    <Form.Item
      label={translate('app.common.webPage')}
      name={name}
      extra={translate('app.common.webPageHelp')}
      rules={[{ type: 'url', message: translate('app.common.invalidUrl') }]}
      normalize={(value?: string) => value?.trim() || undefined}
    >
      <Input placeholder="https://" />
    </Form.Item>
  );
};

export const WebPageButton = ({ url }: { url?: string }) => {
  const translate = useTranslate();
  return url ? (
    <Button icon={<ExportOutlined />} href={url} target="_blank" rel="noopener noreferrer">
      {translate('app.common.open')}
    </Button>
  ) : null;
};
