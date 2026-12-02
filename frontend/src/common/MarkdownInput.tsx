import { useTranslate } from '@refinedev/core';
import { Input, Tabs, Typography } from 'antd';
import MarkdownField from './MarkdownField';

type MarkdownInputProps = { value?: string; onChange?: (value: string) => void; rows?: number };

const MarkdownInput = ({ value, onChange, rows = 6 }: MarkdownInputProps) => {
  const translate = useTranslate();
  return (
    <Tabs
      size="small"
      tabBarStyle={{ marginBottom: 8 }}
      items={[
        {
          key: 'write',
          label: translate('app.common.write'),
          children: <Input.TextArea value={value} onChange={e => onChange?.(e.target.value)} rows={rows} />
        },
        {
          key: 'preview',
          label: translate('app.common.preview'),
          children: value ? (
            <MarkdownField value={value} />
          ) : (
            <Typography.Text type="secondary">{translate('app.common.nothingToPreview')}</Typography.Text>
          )
        }
      ]}
    />
  );
};

export default MarkdownInput;
