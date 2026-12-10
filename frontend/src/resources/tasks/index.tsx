import { useState } from 'react';
import { useForm } from '@refinedev/antd';
import { useSearchParams } from 'react-router';
import { useShow, useTranslate, type CrudFilters } from '@refinedev/core';
import { DatePicker, Descriptions, Form, Input, Radio, Select, Space, Typography, type FormProps } from 'antd';
import dayjs from 'dayjs';
import SimpleList from '../../common/SimpleList';
import MarkdownField from '../../common/MarkdownField';
import MarkdownInput from '../../common/MarkdownInput';
import { WebPageButton, WebPageInput } from '../../common/WebPage';
import { CreateSide, EditSide, ShowSide } from '../../layout/SidePanels';
import { CircleFilter, CircleTags, circleFilters, circleOptions, useCircleParam, useCircles } from '../circles/common';
import { StatusTag, useTaskStatuses } from './statuses';
import { MemberSelect, MemberTags } from '../members/common';

const DueDate = ({ value }: { value?: string }) =>
  value ? (
    <Typography.Text type={dayjs(value).isBefore(dayjs(), 'day') ? 'danger' : undefined}>
      {dayjs(value).format('L')}
    </Typography.Text>
  ) : null;

export const TaskList = () => {
  const translate = useTranslate();
  const { circles } = useCircles();
  const { statuses } = useTaskStatuses();
  const [circleId, setCircleId] = useCircleParam();
  const [statusId, setStatusId] = useState<string>();
  const [assigneeId, setAssigneeId] = useState<string>();

  // Applied in memory by the data provider until LDP containers can filter
  const filters: CrudFilters = [
    ...circleFilters(circles, 'pair:documents', circleId),
    ...(statusId ? [{ field: 'pair:hasStatus', operator: 'eq' as const, value: statusId }] : []),
    ...(assigneeId ? [{ field: 'pair:assignedTo', operator: 'eq' as const, value: assigneeId }] : [])
  ];

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <CircleFilter circles={circles} value={circleId} onChange={setCircleId} />
        <Select
          allowClear
          options={statuses.map(status => ({ value: status.id, label: status.label }))}
          value={statusId}
          onChange={setStatusId}
          placeholder={translate('app.tasks.allStatuses')}
          style={{ width: 180 }}
        />
        <MemberSelect
          value={assigneeId}
          onChange={value => setAssigneeId(value as string | undefined)}
          placeholder={translate('app.tasks.allAssignees')}
          style={{ width: 200 }}
        />
      </Space>
      <SimpleList
        filters={filters}
        sorter={{ field: 'dc:created', order: 'desc' }}
        columns={[
          {
            title: translate('app.common.circle'),
            dataIndex: 'pair:documents',
            render: id => circles.find(circle => circle.id === id)?.['pair:label']
          },
          {
            title: translate('app.tasks.assignedTo'),
            dataIndex: 'pair:assignedTo',
            render: webIds => <MemberTags webIds={webIds} />
          },
          {
            title: translate('app.tasks.status'),
            dataIndex: 'pair:hasStatus',
            render: id => <StatusTag statuses={statuses} id={id} />
          },
          {
            title: translate('app.tasks.dueDate'),
            dataIndex: 'pair:dueDate',
            sorter: true,
            render: date => <DueDate value={date} />
          }
        ]}
      />
    </>
  );
};

export const TaskShow = () => {
  const translate = useTranslate();
  const { result: record, query } = useShow();
  const { circles } = useCircles();
  const { statuses } = useTaskStatuses();
  const circle = circles.find(circle => circle.id === record?.['pair:documents']);

  return (
    <ShowSide
      isLoading={query.isLoading}
      title={record?.['pair:label']}
      extraButtons={<WebPageButton url={record?.['pair:webPage']} />}
    >
      <MarkdownField value={record?.['pair:description']} />
      <Descriptions column={1} colon={false} style={{ marginTop: 16 }}>
        {record?.['pair:hasStatus'] && (
          <Descriptions.Item label={translate('app.tasks.status')}>
            <StatusTag statuses={statuses} id={record['pair:hasStatus']} />
          </Descriptions.Item>
        )}
        {record?.['pair:assignedTo'] && (
          <Descriptions.Item label={translate('app.tasks.assignedTo')}>
            <MemberTags webIds={record?.['pair:assignedTo']} />
          </Descriptions.Item>
        )}
        {circle && (
          <Descriptions.Item label={translate('app.common.circle')}>
            <CircleTags circles={[circle]} />
          </Descriptions.Item>
        )}
        {record?.['pair:dueDate'] && (
          <Descriptions.Item label={translate('app.tasks.dueDate')}>
            <DueDate value={record['pair:dueDate']} />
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

const TaskForm = (formProps: FormProps) => {
  const translate = useTranslate();
  const { circles } = useCircles();
  const { statuses } = useTaskStatuses();
  return (
    <Form {...formProps} layout="vertical">
      <Form.Item label={translate('app.common.title')} name="pair:label" rules={[{ required: true, whitespace: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label={translate('app.common.description')} name="pair:description">
        <MarkdownInput rows={10} />
      </Form.Item>
      <Form.Item label={translate('app.common.circle')} name="pair:documents" rules={[{ required: true }]}>
        <Select showSearch optionFilterProp="label" options={circleOptions(circles)} />
      </Form.Item>
      <Form.Item label={translate('app.tasks.assignedTo')} name="pair:assignedTo">
        <MemberSelect />
      </Form.Item>
      <Form.Item label={translate('app.tasks.status')} name="pair:hasStatus">
        <Radio.Group
          optionType="button"
          options={statuses.map(status => ({ value: status.id, label: status.label }))}
        />
      </Form.Item>
      <Form.Item
        label={translate('app.tasks.dueDate')}
        name="pair:dueDate"
        getValueProps={(value?: string) => ({ value: value && dayjs(value) })}
        normalize={(value?: dayjs.Dayjs) => value?.startOf('day').toISOString()}
      >
        <DatePicker format="L" />
      </Form.Item>
      <WebPageInput name="pair:webPage" />
    </Form>
  );
};

export const TaskCreate = () => {
  const translate = useTranslate();
  const [searchParams] = useSearchParams();
  const { formProps, saveButtonProps } = useForm({ redirect: 'show' });
  const { statuses, isLoading } = useTaskStatuses();
  return (
    <CreateSide title={translate('app.tasks.create')} saveButtonProps={saveButtonProps}>
      {/* Mounted once the statuses are known, for the first one to be the default */}
      {!isLoading && (
        <TaskForm
          {...formProps}
          initialValues={{
            'pair:hasStatus': statuses[0]?.id,
            'pair:documents': searchParams.get('documents') ?? undefined
          }}
        />
      )}
    </CreateSide>
  );
};

export const TaskEdit = () => {
  const translate = useTranslate();
  const { formProps, saveButtonProps, query } = useForm({ redirect: 'show' });
  return (
    <EditSide title={translate('app.tasks.edit')} saveButtonProps={saveButtonProps} isLoading={query?.isLoading}>
      <TaskForm {...formProps} />
    </EditSide>
  );
};
