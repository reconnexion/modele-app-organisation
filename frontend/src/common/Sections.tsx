import type { ReactNode } from 'react';
import { Descriptions, Space, type DescriptionsProps } from 'antd';
import './Sections.css';

// Titled sections, one below the other, separated by a line
const Sections = ({ className, ...props }: DescriptionsProps) => (
  <Descriptions
    column={1}
    layout="vertical"
    colon={false}
    className={['sections', className].filter(Boolean).join(' ')}
    {...props}
  />
);

Sections.Item = Descriptions.Item;

export default Sections;

// A title followed by actions
export const SectionTitle = ({ title, extra }: { title: ReactNode; extra?: ReactNode }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
    <span>{title}</span>
    {extra && <Space style={{ fontWeight: 'normal' }}>{extra}</Space>}
  </div>
);
