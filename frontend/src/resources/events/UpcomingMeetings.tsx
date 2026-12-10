import { useMemo } from 'react';
import { useList, useNavigation, useTranslate } from '@refinedev/core';
import { List } from 'antd';
import { Link } from 'react-router';
import dayjs from 'dayjs';
import type { Event } from './types';
import { CompactItem } from '../circles/CircleItems';

const UpcomingMeetings = ({ circleId, max = 4 }: { circleId: string; max?: number }) => {
  const translate = useTranslate();
  const { showUrl } = useNavigation();
  const { result, query } = useList<Event>({ resource: 'events', pagination: { mode: 'off' } });

  const meetings = useMemo(() => {
    const now = dayjs();
    return (result.data ?? [])
      .filter(event => event['pair:concerns'] === circleId && event.startTime)
      .filter(event => !dayjs(event.endTime ?? event.startTime).isBefore(now))
      .sort((a, b) => a.startTime!.localeCompare(b.startTime!))
      .slice(0, max);
  }, [result.data, circleId, max]);

  return (
    <div style={{ width: '100%' }}>
      <List
        size="small"
        split={false}
        loading={query.isLoading}
        dataSource={meetings}
        locale={{ emptyText: translate('app.circles.noUpcomingMeeting') }}
        renderItem={event => (
          <CompactItem
            before={dayjs(event.startTime).format('LLL')}
            link={<Link to={showUrl('events', event.id)}>{event.name}</Link>}
          />
        )}
      />
    </div>
  );
};

export default UpcomingMeetings;
