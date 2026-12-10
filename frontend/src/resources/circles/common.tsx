import { useList, useNavigation, useTranslate, type CrudFilters } from '@refinedev/core';
import { Select, Space, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { Circle } from './CirclePacking';

// All the circles, shared by the views which need them
export const useCircles = () => {
  const { result, query } = useList<Circle>({ resource: 'circles', pagination: { mode: 'off' } });
  return { circles: result.data ?? [], isLoading: query.isLoading };
};

// The circle and all its sub-circles, at any depth
export const getDescendants = (circles: Circle[], id?: string) => {
  const descendants = new Set<string>(id ? [id] : []);
  let added = true;
  while (added) {
    added = false;
    for (const circle of circles) {
      if (circle['pair:partOf'] && descendants.has(circle['pair:partOf']) && !descendants.has(circle.id)) {
        descendants.add(circle.id);
        added = true;
      }
    }
  }
  return descendants;
};

export const circleOptions = (circles: Circle[], excluded = new Set<string>()) =>
  circles
    .filter(circle => !excluded.has(circle.id))
    .map(circle => ({ value: circle.id, label: circle['pair:label'] ?? '' }))
    .sort((a, b) => a.label.localeCompare(b.label));

export const CircleTags = ({ circles }: { circles: Circle[] }) => {
  const { showUrl } = useNavigation();
  return (
    <Space size={[0, 8]} wrap>
      {circles.map(circle => (
        <Link key={circle.id} to={showUrl('circles', circle.id)}>
          <Tag color="green">{circle['pair:label']}</Tag>
        </Link>
      ))}
    </Space>
  );
};

// The records linked to the circle or to one of its sub-circles
export const circleFilters = (circles: Circle[], field: string, circleId?: string): CrudFilters =>
  circleId ? [{ field, operator: 'in', value: [...getDescendants(circles, circleId)] }] : [];

export const CircleFilter = ({
  circles,
  value,
  onChange
}: {
  circles: Circle[];
  value?: string;
  onChange: (value?: string) => void;
}) => {
  const translate = useTranslate();
  return (
    <Select
      allowClear
      showSearch
      optionFilterProp="label"
      options={circleOptions(circles)}
      value={value}
      onChange={onChange}
      placeholder={translate('app.common.allCircles')}
      style={{ width: 220 }}
    />
  );
};

// Initialized with `?circle=` (the "See all" links of the circles), and kept while records are opened
export const useCircleParam = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get('circle') ?? undefined;
  const [circleId, setCircleId] = useState(param);
  // The list stays mounted when going from a record to a filtered list ("See all")
  useEffect(() => {
    if (param) setCircleId(param);
  }, [param]);
  const change = (value?: string) => {
    setCircleId(value);
    setSearchParams(
      params => {
        if (value) params.set('circle', value);
        else params.delete('circle');
        return params;
      },
      { replace: true }
    );
  };
  return [circleId, change] as const;
};
