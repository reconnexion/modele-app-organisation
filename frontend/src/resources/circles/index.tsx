import { useEffect, useMemo } from 'react';
import { CreateButton, useForm } from '@refinedev/antd';
import { useCan, useNavigation, useResourceParams, useShow, useTranslate } from '@refinedev/core';
import { Descriptions, Empty, Grid, Space, Spin } from 'antd';
import { CheckSquareOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router';
import { arrayOf } from '@activitypods/refine-providers';
import MarkdownField from '../../common/MarkdownField';
import { CreateSide, EditSide, ShowSide } from '../../layout/SidePanels';
import CircleForm from './CircleForm';
import CirclePacking, { type Circle } from './CirclePacking';
import { CircleTags, useCircles } from './common';
import UpcomingMeetings from '../events/UpcomingMeetings';
import { StatusTag, useTaskStatuses } from '../tasks/statuses';
import Channels from './Channels';
import CircleItems from './CircleItems';

export const CircleList = () => {
  const translate = useTranslate();
  const { circles, isLoading } = useCircles();
  const { id, action } = useResourceParams();
  const { show, list } = useNavigation();
  const screens = Grid.useBreakpoint();

  const roots = circles.filter(circle => !circles.some(parent => parent.id === circle['pair:partOf']));
  const mainCircleId = roots.length === 1 ? roots[0].id : undefined;

  // As in OrganiGraph, the main circle is shown when nothing is selected (on mobile, the panel would hide the circles)
  useEffect(() => {
    if (action === 'list' && screens.md && mainCircleId) show('circles', mainCircleId, 'replace');
  }, [action, screens.md, mainCircleId, show]);

  if (!isLoading && circles.length === 0) return <Empty description={translate('app.circles.empty')} />;

  return (
    <Spin spinning={isLoading}>
      <div style={{ height: 'calc(100dvh - 160px)', minHeight: 300 }}>
        {circles.length > 0 && (
          <CirclePacking
            circles={circles}
            selectedId={id?.toString()}
            onSelect={circleId => (circleId ? show('circles', circleId) : list('circles'))}
          />
        )}
      </div>
    </Spin>
  );
};

export const CircleShow = () => {
  const translate = useTranslate();
  const { result: record, query } = useShow<Circle & Record<string, any>>();
  const { circles } = useCircles();
  const parent = circles.find(circle => circle.id === record?.['pair:partOf']);
  const subCircles = useMemo(
    () => circles.filter(circle => record && circle['pair:partOf'] === record.id),
    [circles, record]
  );
  const homePages = arrayOf<string>(record?.['pair:homePage']);
  const { data: canCreate } = useCan({ resource: 'circles', action: 'create' });
  const { data: canListEvents } = useCan({ resource: 'events', action: 'list' });
  const { data: canListTasks } = useCan({ resource: 'tasks', action: 'list' });
  const { data: canListDocuments } = useCan({ resource: 'documents', action: 'list' });
  const { statuses } = useTaskStatuses();

  return (
    <ShowSide isLoading={query.isLoading} title={record?.['pair:label']}>
      <Descriptions column={1} layout="vertical" colon={false}>
        {record?.['hc:purpose'] && (
          <Descriptions.Item label={translate('app.circles.purpose')}>
            <MarkdownField value={record['hc:purpose']} />
          </Descriptions.Item>
        )}
        {record?.['hc:accountabilities'] && (
          <Descriptions.Item label={translate('app.circles.accountabilities')}>
            <MarkdownField value={record['hc:accountabilities']} />
          </Descriptions.Item>
        )}
        {record?.['hc:domain'] && (
          <Descriptions.Item label={translate('app.circles.domain')}>{record['hc:domain']}</Descriptions.Item>
        )}
        {homePages.length > 0 && (
          <Descriptions.Item label={translate('app.circles.channels')}>
            <Channels urls={homePages} />
          </Descriptions.Item>
        )}
        {parent && (
          <Descriptions.Item label={translate('app.circles.partOf')}>
            <CircleTags circles={[parent]} />
          </Descriptions.Item>
        )}
        {record && (subCircles.length > 0 || canCreate?.can) && (
          <Descriptions.Item label={translate('app.circles.subCircles')}>
            <Space wrap>
              <CircleTags circles={subCircles} />
              <CreateButton resource="circles" size="small" meta={{ query: { partOf: record.id } }}>
                {translate('app.circles.addSubCircle')}
              </CreateButton>
            </Space>
          </Descriptions.Item>
        )}
        {record && canListEvents?.can && (
          <Descriptions.Item label={translate('app.circles.upcomingMeetings')}>
            <UpcomingMeetings circleId={record.id} />
          </Descriptions.Item>
        )}
        {record && canListTasks?.can && (
          <Descriptions.Item label={translate('app.circles.projects')}>
            <CircleItems
              resource="tasks"
              circleId={record.id}
              icon={<CheckSquareOutlined />}
              description={task => <StatusTag statuses={statuses} id={task['pair:hasStatus']} />}
              emptyText={translate('app.circles.noProject')}
              createLabel={translate('app.tasks.create')}
            />
          </Descriptions.Item>
        )}
        {record && canListDocuments?.can && (
          <Descriptions.Item label={translate('app.circles.documents')}>
            <CircleItems
              resource="documents"
              circleId={record.id}
              icon={<FileTextOutlined />}
              description={document => document['dc:created'] && dayjs(document['dc:created']).format('L')}
              emptyText={translate('app.circles.noDocument')}
              createLabel={translate('app.documents.create')}
            />
          </Descriptions.Item>
        )}
      </Descriptions>
    </ShowSide>
  );
};

export const CircleCreate = () => {
  const translate = useTranslate();
  const [searchParams] = useSearchParams();
  const partOf = searchParams.get('partOf') ?? undefined;
  const { formProps, saveButtonProps } = useForm({ redirect: 'show' });

  useEffect(() => {
    formProps.form?.setFieldValue('pair:partOf', partOf);
  }, [partOf, formProps.form]);

  return (
    <CreateSide title={translate('app.circles.create')} saveButtonProps={saveButtonProps}>
      <CircleForm {...formProps} initialValues={{ 'pair:partOf': partOf }} />
    </CreateSide>
  );
};

export const CircleEdit = () => {
  const translate = useTranslate();
  const { id } = useResourceParams();
  const { formProps, saveButtonProps, query } = useForm({ redirect: 'show' });
  return (
    <EditSide title={translate('app.circles.edit')} saveButtonProps={saveButtonProps} isLoading={query?.isLoading}>
      <CircleForm {...formProps} circleId={id?.toString()} />
    </EditSide>
  );
};
