import { useState } from 'react';
import { useForm } from '@refinedev/antd';
import { useSearchParams } from 'react-router';
import { useGetIdentity, useMany, useShow, type BaseRecord, type CrudFilters } from '@refinedev/core';
import type { Identity } from '@activitypods/refine-providers';
import { Avatar, Button, Descriptions, Form, Input, Select, Space, type FormProps } from 'antd';
import { ExportOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import SimpleList from '../../common/SimpleList';
import MarkdownField from '../../common/MarkdownField';
import MarkdownInput from '../../common/MarkdownInput';
import { CreateSide, EditSide, ShowSide } from '../../layout/SidePanels';
import { CircleFilter, CircleTags, circleFilters, circleOptions, useCircleParam, useCircles } from '../circles/common';

// Only the WebIDs are public, not the profiles: the name and avatar are only known for the logged-in user
const useAuthors = (records: BaseRecord[]) => {
  const { data: identity } = useGetIdentity<Identity>();
  const ids = [...new Set(records.map(record => record['dc:creator']).filter(Boolean))];
  const { result } = useMany({ resource: 'actors', ids, liveMode: 'off', queryOptions: { enabled: ids.length > 0 } });

  return (id?: string) => {
    if (!id) return undefined;
    if (id === identity?.id) return { name: identity.name, avatar: identity.avatar };
    const actor = result.data?.find(actor => actor.id === id);
    return { name: actor?.name ?? actor?.preferredUsername ?? id };
  };
};

const Author = ({ author }: { author?: { name: string; avatar?: string } }) =>
  author ? (
    <Space size={8}>
      <Avatar size="small" src={author.avatar} icon={!author.avatar && <UserOutlined />} />
      {author.name}
    </Space>
  ) : null;

export const DocumentList = () => {
  const { circles } = useCircles();
  const [circleId, setCircleId] = useCircleParam();
  const [search, setSearch] = useState<string>();
  const [records, setRecords] = useState<BaseRecord[]>([]);
  const getAuthor = useAuthors(records);

  // Applied in memory by the data provider until LDP containers can filter
  const filters: CrudFilters = [
    ...circleFilters(circles, 'pair:documents', circleId),
    ...(search ? [{ field: 'q', operator: 'contains' as const, value: search }] : [])
  ];

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input.Search allowClear placeholder="Rechercher" onSearch={value => setSearch(value || undefined)} />
        <CircleFilter circles={circles} value={circleId} onChange={setCircleId} />
      </Space>
      <SimpleList
        filters={filters}
        sorter={{ field: 'dc:created', order: 'desc' }}
        onDataChange={setRecords}
        columns={[
          {
            title: 'Cercle',
            dataIndex: 'pair:documents',
            render: id => circles.find(circle => circle.id === id)?.['pair:label']
          },
          { title: 'Auteur', dataIndex: 'dc:creator', render: id => <Author author={getAuthor(id)} /> },
          {
            title: 'Créé le',
            dataIndex: 'dc:created',
            sorter: true,
            render: date => date && dayjs(date).format('L')
          }
        ]}
      />
    </>
  );
};

export const DocumentShow = () => {
  const { result: record, query } = useShow();
  const { circles } = useCircles();
  const getAuthor = useAuthors(record ? [record] : []);
  const circle = circles.find(circle => circle.id === record?.['pair:documents']);

  return (
    <ShowSide
      isLoading={query.isLoading}
      title={record?.['pair:label']}
      extraButtons={
        record?.['pair:webPage'] && (
          <Button icon={<ExportOutlined />} href={record['pair:webPage']} target="_blank" rel="noopener noreferrer">
            Ouvrir
          </Button>
        )
      }
    >
      <MarkdownField value={record?.['pair:description']} />
      <Descriptions column={1} colon={false} style={{ marginTop: 16 }}>
        {circle && (
          <Descriptions.Item label="Cercle">
            <CircleTags circles={[circle]} />
          </Descriptions.Item>
        )}
        {record?.['dc:creator'] && (
          <Descriptions.Item label="Auteur">
            <Author author={getAuthor(record['dc:creator'])} />
          </Descriptions.Item>
        )}
        {record?.['dc:created'] && (
          <Descriptions.Item label="Créé le">{dayjs(record['dc:created']).format('LLL')}</Descriptions.Item>
        )}
      </Descriptions>
    </ShowSide>
  );
};

const DocumentForm = (formProps: FormProps) => {
  const { circles } = useCircles();
  return (
    <Form {...formProps} layout="vertical">
      <Form.Item label="Titre" name="pair:label" rules={[{ required: true, whitespace: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label="Description" name="pair:description">
        <MarkdownInput rows={10} />
      </Form.Item>
      <Form.Item label="Cercle" name="pair:documents">
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          options={circleOptions(circles)}
          placeholder="Aucun cercle"
        />
      </Form.Item>
      <Form.Item
        label="Page web"
        name="pair:webPage"
        extra="Lien vers le document, s'il est ailleurs (pad, cloud...)"
        rules={[{ type: 'url', message: 'Adresse invalide' }]}
        normalize={(value?: string) => value?.trim() || undefined}
      >
        <Input placeholder="https://" />
      </Form.Item>
    </Form>
  );
};

export const DocumentCreate = () => {
  const [searchParams] = useSearchParams();
  const { formProps, saveButtonProps } = useForm({ redirect: 'show' });
  return (
    <CreateSide title="Nouveau document" saveButtonProps={saveButtonProps}>
      <DocumentForm {...formProps} initialValues={{ 'pair:documents': searchParams.get('documents') ?? undefined }} />
    </CreateSide>
  );
};

export const DocumentEdit = () => {
  const { formProps, saveButtonProps, query } = useForm({ redirect: 'show' });
  return (
    <EditSide title="Modifier le document" saveButtonProps={saveButtonProps} isLoading={query?.isLoading}>
      <DocumentForm {...formProps} />
    </EditSide>
  );
};
