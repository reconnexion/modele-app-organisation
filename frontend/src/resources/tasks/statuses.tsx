import { useMemo } from 'react';
import { useList } from '@refinedev/core';
import { Tag } from 'antd';
import { localized } from '../../common/localized';

export type TaskStatus = { id: string; label: string; color: string };

const COLORS = ['default', 'gold', 'blue', 'green', 'purple', 'red'];

// Created by the app at configuration, in the order of the workflow
export const useTaskStatuses = () => {
  const { result, query } = useList({ resource: 'task-statuses', pagination: { mode: 'off' } });
  const statuses = useMemo(
    () =>
      [...(result.data ?? [])]
        .sort((a, b) => String(a['dc:created'] ?? '').localeCompare(String(b['dc:created'] ?? '')))
        .map((status, i) => ({
          id: status.id as string,
          label: localized(status['pair:label']),
          color: COLORS[i % COLORS.length]
        })),
    [result.data]
  );
  return { statuses, isLoading: query.isLoading };
};

export const StatusTag = ({ statuses, id }: { statuses: TaskStatus[]; id?: string }) => {
  const status = statuses.find(status => status.id === id);
  return status ? <Tag color={status.color}>{status.label}</Tag> : null;
};
