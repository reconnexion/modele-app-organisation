import { Button, Form, Input } from 'antd';
import { ExportOutlined } from '@ant-design/icons';

// Link to the record on another tool (pad, cloud, forum...), as the "view source" button of OrganiGraph
export const WebPageInput = ({ name }: { name: string }) => (
  <Form.Item
    label="Page web"
    name={name}
    extra="Lien vers une page externe (pad, cloud, forum...)"
    rules={[{ type: 'url', message: 'Adresse invalide' }]}
    normalize={(value?: string) => value?.trim() || undefined}
  >
    <Input placeholder="https://" />
  </Form.Item>
);

export const WebPageButton = ({ url }: { url?: string }) =>
  url ? (
    <Button icon={<ExportOutlined />} href={url} target="_blank" rel="noopener noreferrer">
      Ouvrir
    </Button>
  ) : null;
