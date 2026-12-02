import { useMemo, type ReactNode } from 'react';
import { CreateButton } from '@refinedev/antd';
import { useList, useNavigation, useTranslate, type BaseRecord } from '@refinedev/core';
import { List, Space } from 'antd';
import { Link } from 'react-router';

// The last records directly linked to a circle (not to its sub-circles), with links to all of them
const CircleItems = ({
  resource,
  circleId,
  icon,
  description,
  emptyText,
  createLabel,
  max = 4
}: {
  resource: string;
  circleId: string;
  icon: ReactNode;
  description?: (record: BaseRecord) => ReactNode;
  emptyText: string;
  createLabel: string;
  max?: number;
}) => {
  const translate = useTranslate();
  const { showUrl, listUrl } = useNavigation();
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
        loading={query.isLoading}
        dataSource={last}
        locale={{ emptyText }}
        renderItem={record => (
          <List.Item>
            <List.Item.Meta
              avatar={icon}
              title={<Link to={showUrl(resource, record.id!)}>{record['pair:label']}</Link>}
              description={description?.(record)}
            />
          </List.Item>
        )}
      />
      <Space wrap>
        <CreateButton resource={resource} size="small" meta={{ query: { documents: circleId } }}>
          {createLabel}
        </CreateButton>
        {/* With the sub-circles */}
        <Link to={`${listUrl(resource)}?${new URLSearchParams({ circle: circleId })}`}>
          {translate('app.common.seeAll')}
        </Link>
      </Space>
    </div>
  );
};

export default CircleItems;
