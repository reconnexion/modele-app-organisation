import { useEffect } from 'react';
import { useTable } from '@refinedev/antd';
import {
  useNavigation,
  useResourceParams,
  useTranslate,
  type BaseRecord,
  type CrudFilters,
  type CrudSort
} from '@refinedev/core';
import { Table, type TableColumnsType } from 'antd';

type SimpleListProps = {
  columns?: TableColumnsType<BaseRecord>;
  filters?: CrudFilters;
  sorter?: CrudSort;
  // To load data related to the displayed records
  onDataChange?: (records: BaseRecord[]) => void;
};

// Clicking a row opens the record in the side panel
const SimpleList = ({
  columns = [],
  filters = [],
  sorter = { field: 'pair:label', order: 'asc' },
  onDataChange
}: SimpleListProps) => {
  const translate = useTranslate();
  const { show } = useNavigation();
  const { resource, id } = useResourceParams();
  // The URL is the one of the record opened in the panel
  const { tableProps } = useTable({
    syncWithLocation: false,
    sorters: { initial: [sorter] },
    filters: { permanent: filters }
  });

  useEffect(() => {
    onDataChange?.([...(tableProps.dataSource ?? [])]);
  }, [tableProps.dataSource]);

  return (
    <Table
      {...tableProps}
      rowKey="id"
      size="middle"
      onRow={record => ({
        onClick: () => show(resource!.name, record.id!),
        style: { cursor: 'pointer', background: record.id === id ? '#e6f7f1' : undefined }
      })}
      columns={[{ title: translate('app.common.name'), dataIndex: 'pair:label', sorter: true }, ...columns]}
    />
  );
};

export default SimpleList;
