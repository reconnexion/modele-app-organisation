import { useMemo, type ReactNode } from 'react';
import { CreateButton, type CreateButtonProps } from '@refinedev/antd';
import { useList, useNavigation, useTranslate, type BaseRecord } from '@refinedev/core';
import { Button, List, Space, Typography } from 'antd';
import { UnorderedListOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

const discreetStyle = { color: 'rgba(0, 0, 0, 0.55)', boxShadow: 'none' };

export const AddButton = (props: CreateButtonProps) => {
  const translate = useTranslate();
  return (
    <CreateButton color="default" variant="filled" size="small" style={discreetStyle} {...props}>
      {translate('app.common.new')}
    </CreateButton>
  );
};

// One line per record, with what matters most (a date, a status…) next to its name
export const CompactItem = ({ before, link, after }: { before?: ReactNode; link: ReactNode; after?: ReactNode }) => (
  <List.Item style={{ justifyContent: 'flex-start', gap: 8, paddingInline: 0, paddingBlock: 4 }}>
    {before && (
      <Typography.Text type="secondary" style={{ flexShrink: 0 }}>
        {before}
      </Typography.Text>
    )}
    <Typography.Text ellipsis>{link}</Typography.Text>
    {after && <span style={{ flexShrink: 0, color: 'rgba(0, 0, 0, 0.45)' }}>{after}</span>}
  </List.Item>
);

// To create a record linked to the circle, and to see all of them (with the sub-circles)
export const CircleItemsActions = ({
  resource,
  circleId,
  field = 'documents'
}: {
  resource: string;
  circleId: string;
  field?: string;
}) => {
  const translate = useTranslate();
  const { listUrl } = useNavigation();
  return (
    <Space size={8}>
      <AddButton resource={resource} meta={{ query: { [field]: circleId } }} />
      <Link to={`${listUrl(resource)}?${new URLSearchParams({ circle: circleId })}`}>
        <Button color="default" variant="filled" size="small" icon={<UnorderedListOutlined />} style={discreetStyle}>
          {translate('app.common.seeAll')}
        </Button>
      </Link>
    </Space>
  );
};

// The last records directly linked to a circle (not to its sub-circles), with links to all of them
const CircleItems = ({
  resource,
  circleId,
  before,
  after,
  emptyText,
  max = 4
}: {
  resource: string;
  circleId: string;
  before?: (record: BaseRecord) => ReactNode;
  after?: (record: BaseRecord) => ReactNode;
  emptyText: string;
  max?: number;
}) => {
  const { showUrl } = useNavigation();
  const { result, query } = useList({ resource, pagination: { mode: 'off' } });

  const last = useMemo(
    () =>
      (result.data ?? [])
        .filter(record => record['pair:documents'] === circleId)
        .sort((a, b) => String(b['dc:created'] ?? '').localeCompare(String(a['dc:created'] ?? '')))
        .slice(0, max),
    [result.data, circleId, max]
  );

  return (
    <div style={{ width: '100%' }}>
      <List
        size="small"
        split={false}
        loading={query.isLoading}
        dataSource={last}
        locale={{ emptyText }}
        renderItem={record => (
          <CompactItem
            before={before?.(record)}
            link={<Link to={showUrl(resource, record.id!)}>{record['pair:label']}</Link>}
            after={after?.(record)}
          />
        )}
      />
    </div>
  );
};

export default CircleItems;
