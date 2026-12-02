import { useState } from 'react';
import { useForm } from '@refinedev/antd';
import { useSearchParams } from 'react-router';
import { useGetIdentity, useMany, useShow, useTranslate, type BaseRecord, type CrudFilters } from '@refinedev/core';
import type { Identity } from '@activitypods/refine-providers';
import { Avatar, Descriptions, Form, Input, Select, Space, type FormProps } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import SimpleList from '../../common/SimpleList';
import MarkdownField from '../../common/MarkdownField';
import MarkdownInput from '../../common/MarkdownInput';
import { WebPageButton, WebPageInput } from '../../common/WebPage';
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
  const translate = useTranslate();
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
        <Input.Search
          allowClear
          placeholder={translate('app.common.search')}
          onSearch={value => setSearch(value || undefined)}
        />
        <CircleFilter circles={circles} value={circleId} onChange={setCircleId} />
      </Space>
      <SimpleList
        filters={filters}
        sorter={{ field: 'dc:created', order: 'desc' }}
        onDataChange={setRecords}
        columns={[
          {
            title: translate('app.common.circle'),
            dataIndex: 'pair:documents',
            render: id => circles.find(circle => circle.id === id)?.['pair:label']
          },
          {
            title: translate('app.common.author'),
            dataIndex: 'dc:creator',
            render: id => <Author author={getAuthor(id)} />
          },
          {
            title: translate('app.common.createdAt'),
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
  const translate = useTranslate();
  const { result: record, query } = useShow();
  const { circles } = useCircles();
  const getAuthor = useAuthors(record ? [record] : []);
  const circle = circles.find(circle => circle.id === record?.['pair:documents']);

  return (
    <ShowSide
      isLoading={query.isLoading}
      title={record?.['pair:label']}
      extraButtons={<WebPageButton url={record?.['pair:webPage']} />}
    >
      <MarkdownField value={record?.['pair:description']} />
      <Descriptions column={1} colon={false} style={{ marginTop: 16 }}>
        {circle && (
          <Descriptions.Item label={translate('app.common.circle')}>
            <CircleTags circles={[circle]} />
          </Descriptions.Item>
        )}
        {record?.['dc:creator'] && (
          <Descriptions.Item label={translate('app.common.author')}>
            <Author author={getAuthor(record['dc:creator'])} />
          </Descriptions.Item>
        )}
        {record?.['dc:created'] && (
          <Descriptions.Item label={translate('app.common.createdAt')}>
            {dayjs(record['dc:created']).format('LLL')}
          </Descriptions.Item>
        )}
      </Descriptions>
    </ShowSide>
  );
};

const DocumentForm = (formProps: FormProps) => {
  const translate = useTranslate();
  const { circles } = useCircles();
  return (
    <Form {...formProps} layout="vertical">
      <Form.Item label={translate('app.common.title')} name="pair:label" rules={[{ required: true, whitespace: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label={translate('app.common.description')} name="pair:description">
        <MarkdownInput rows={10} />
      </Form.Item>
      <Form.Item label={translate('app.common.circle')} name="pair:documents">
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          options={circleOptions(circles)}
          placeholder={translate('app.common.noCircle')}
        />
      </Form.Item>
      <WebPageInput name="pair:webPage" />
    </Form>
  );
};

export const DocumentCreate = () => {
  const translate = useTranslate();
  const [searchParams] = useSearchParams();
  const { formProps, saveButtonProps } = useForm({ redirect: 'show' });
  return (
    <CreateSide title={translate('app.documents.create')} saveButtonProps={saveButtonProps}>
      <DocumentForm {...formProps} initialValues={{ 'pair:documents': searchParams.get('documents') ?? undefined }} />
    </CreateSide>
  );
};

export const DocumentEdit = () => {
  const translate = useTranslate();
  const { formProps, saveButtonProps, query } = useForm({ redirect: 'show' });
  return (
    <EditSide title={translate('app.documents.edit')} saveButtonProps={saveButtonProps} isLoading={query?.isLoading}>
      <DocumentForm {...formProps} />
    </EditSide>
  );
};
