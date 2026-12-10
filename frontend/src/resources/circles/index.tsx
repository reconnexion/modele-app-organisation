import { useEffect, useMemo } from 'react';
import { useForm } from '@refinedev/antd';
import { useCan, useNavigation, useResourceParams, useShow, useTranslate } from '@refinedev/core';
import { Empty, Grid, Spin } from 'antd';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router';
import { arrayOf } from '@activitypods/refine-providers';
import MarkdownField from '../../common/MarkdownField';
import Sections, { SectionTitle } from '../../common/Sections';
import { CreateSide, EditSide, ShowSide } from '../../layout/SidePanels';
import CircleForm from './CircleForm';
import CirclePacking, { type Circle } from './CirclePacking';
import { CircleTags, useCircles } from './common';
import UpcomingMeetings from '../events/UpcomingMeetings';
import { StatusTag, useTaskStatuses } from '../tasks/statuses';
import Channels from './Channels';
import { MemberTags } from '../members/common';
import CircleItems, { AddButton, CircleItemsActions } from './CircleItems';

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
      <Sections>
        {record?.['hc:leadBy'] && (
          <Sections.Item label={translate('app.circles.leadBy')}>
            <MemberTags webIds={record['hc:leadBy']} />
          </Sections.Item>
        )}
        {arrayOf(record?.['pair:affiliates']).length > 0 && (
          <Sections.Item label={translate('app.circles.affiliates')}>
            <MemberTags webIds={record?.['pair:affiliates']} />
          </Sections.Item>
        )}
        {record?.['hc:purpose'] && (
          <Sections.Item label={translate('app.circles.purpose')}>
            <MarkdownField value={record['hc:purpose']} />
          </Sections.Item>
        )}
        {record?.['hc:accountabilities'] && (
          <Sections.Item label={translate('app.circles.accountabilities')}>
            <MarkdownField value={record['hc:accountabilities']} />
          </Sections.Item>
        )}
        {record?.['hc:domain'] && (
          <Sections.Item label={translate('app.circles.domain')}>{record['hc:domain']}</Sections.Item>
        )}
        {homePages.length > 0 && (
          <Sections.Item label={translate('app.circles.channels')}>
            <Channels urls={homePages} />
          </Sections.Item>
        )}
        {parent && (
          <Sections.Item label={translate('app.circles.partOf')}>
            <CircleTags circles={[parent]} />
          </Sections.Item>
        )}
        {record && (subCircles.length > 0 || canCreate?.can) && (
          <Sections.Item
            label={
              <SectionTitle
                title={translate('app.circles.subCircles')}
                extra={<AddButton resource="circles" meta={{ query: { partOf: record.id } }} />}
              />
            }
          >
            <CircleTags circles={subCircles} />
          </Sections.Item>
        )}
        {record && canListEvents?.can && (
          <Sections.Item
            label={
              <SectionTitle
                title={translate('app.circles.upcomingMeetings')}
                extra={<CircleItemsActions resource="events" circleId={record.id} field="concerns" />}
              />
            }
          >
            <UpcomingMeetings circleId={record.id} />
          </Sections.Item>
        )}
        {record && canListTasks?.can && (
          <Sections.Item
            label={
              <SectionTitle
                title={translate('app.circles.projects')}
                extra={<CircleItemsActions resource="tasks" circleId={record.id} />}
              />
            }
          >
            <CircleItems
              resource="tasks"
              circleId={record.id}
              after={task => <StatusTag statuses={statuses} id={task['pair:hasStatus']} />}
              emptyText={translate('app.circles.noProject')}
            />
          </Sections.Item>
        )}
        {record && canListDocuments?.can && (
          <Sections.Item
            label={
              <SectionTitle
                title={translate('app.circles.documents')}
                extra={<CircleItemsActions resource="documents" circleId={record.id} />}
              />
            }
          >
            <CircleItems
              resource="documents"
              circleId={record.id}
              after={document => document['dc:created'] && dayjs(document['dc:created']).format('L')}
              emptyText={translate('app.circles.noDocument')}
            />
          </Sections.Item>
        )}
      </Sections>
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
