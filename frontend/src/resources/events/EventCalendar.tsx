import { useMemo, useState } from 'react';
import { useCan, useGo, useList, useNavigation, useResourceParams, useTranslate } from '@refinedev/core';
import { Badge, Button, Calendar, Empty, Grid, Input, List, Space, Spin, Typography } from 'antd';
import { CalendarOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { CircleFilter, getDescendants, useCircleParam, useCircles } from '../circles/common';
import type { Event } from './types';

const dayKey = (date: Dayjs) => date.format('YYYY-MM-DD');

// On small screens, the events of the month as a list, as in OrganiGraph
const MonthList = ({ eventsByDay, openEventId }: { eventsByDay: Map<string, Event[]>; openEventId?: string }) => {
  const translate = useTranslate();
  const { show } = useNavigation();
  const [month, setMonth] = useState(() => dayjs().startOf('month'));

  const days = [...eventsByDay.keys()].filter(key => dayjs(key).isSame(month, 'month')).sort();

  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', margin: '16px 0' }}>
        <Button icon={<LeftOutlined />} onClick={() => setMonth(month.subtract(1, 'month'))} />
        <Typography.Text strong style={{ textTransform: 'capitalize' }}>
          {month.format('MMMM YYYY')}
        </Typography.Text>
        <Button icon={<RightOutlined />} onClick={() => setMonth(month.add(1, 'month'))} />
      </Space>
      {days.length === 0 && <Empty description={translate('app.events.noEventThisMonth')} />}
      {days.map(day => (
        <div key={day}>
          <Typography.Text type="secondary" style={{ textTransform: 'capitalize' }}>
            {dayjs(day).format('dddd D MMMM')}
          </Typography.Text>
          <List
            size="small"
            dataSource={eventsByDay.get(day)}
            renderItem={event => (
              <List.Item
                onClick={() => show('events', event.id)}
                style={{ cursor: 'pointer', fontWeight: event.id === openEventId ? 'bold' : undefined }}
              >
                <List.Item.Meta
                  avatar={<CalendarOutlined />}
                  title={event.name}
                  // Only the first day of an event spanning several days has its time
                  description={dayjs(event.startTime).isSame(day, 'day') && dayjs(event.startTime).format('HH:mm')}
                />
              </List.Item>
            )}
          />
        </div>
      ))}
    </>
  );
};

const EventCalendar = () => {
  const translate = useTranslate();
  const go = useGo();
  // Unlike go(), it encodes the URI of the event
  const { show } = useNavigation();
  const { data: canCreate } = useCan({ resource: 'events', action: 'create' });
  const { id: openEventId } = useResourceParams();
  const [search, setSearch] = useState<string>();
  // Applied in memory by the data provider until LDP containers can filter
  const { result, query } = useList<Event>({
    resource: 'events',
    pagination: { mode: 'off' },
    filters: search ? [{ field: 'q', operator: 'contains', value: search }] : []
  });
  const { circles } = useCircles();
  const [circleId, setCircleId] = useCircleParam();
  const isMobile = Grid.useBreakpoint().md === false;

  // TODO filter on the server, once LDP containers can do it
  const events = useMemo(() => {
    if (!circleId) return result.data ?? [];
    const circleIds = getDescendants(circles, circleId);
    return (result.data ?? []).filter(event => event['pair:concerns'] && circleIds.has(event['pair:concerns']));
  }, [result.data, circles, circleId]);

  const eventsByDay = useMemo(() => {
    const days = new Map<string, Event[]>();
    for (const event of events) {
      if (!event.startTime) continue;
      const end = dayjs(event.endTime ?? event.startTime);
      for (let day = dayjs(event.startTime).startOf('day'); !day.isAfter(end, 'day'); day = day.add(1, 'day')) {
        days.set(dayKey(day), [...(days.get(dayKey(day)) ?? []), event]);
      }
    }
    for (const events of days.values()) events.sort((a, b) => a.startTime!.localeCompare(b.startTime!));
    return days;
  }, [events]);

  const dateCellRender = (date: Dayjs) => (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {(eventsByDay.get(dayKey(date)) ?? []).map(event => (
        <li
          key={event.id}
          onClick={e => {
            e.stopPropagation();
            show('events', event.id);
          }}
          style={{
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            fontWeight: event.id === openEventId ? 'bold' : undefined
          }}
        >
          <Badge status="processing" text={`${dayjs(event.startTime).format('HH:mm')} ${event.name ?? ''}`} />
        </li>
      ))}
    </ul>
  );

  return (
    <Spin spinning={query.isLoading}>
      <Space wrap>
        <Input.Search
          allowClear
          placeholder={translate('app.common.search')}
          onSearch={value => setSearch(value || undefined)}
        />
        <CircleFilter circles={circles} value={circleId} onChange={setCircleId} />
      </Space>
      {isMobile ? (
        <MonthList eventsByDay={eventsByDay} openEventId={openEventId?.toString()} />
      ) : (
        <Calendar
          cellRender={(date, info) => (info.type === 'date' ? dateCellRender(date) : info.originNode)}
          onSelect={(date, { source }) => {
            if (source === 'date' && canCreate?.can) {
              go({
                to: { resource: 'events', action: 'create' },
                query: {
                  startTime: date.hour(18).minute(0).second(0).millisecond(0).toISOString(),
                  concerns: circleId
                }
              });
            }
          }}
        />
      )}
    </Spin>
  );
};

export default EventCalendar;
