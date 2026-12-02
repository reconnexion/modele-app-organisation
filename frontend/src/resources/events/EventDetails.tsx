import { DateField } from '@refinedev/antd';
import { useTranslate } from '@refinedev/core';
import { Descriptions } from 'antd';
import MarkdownField from '../../common/MarkdownField';
import { CircleTags, useCircles } from '../circles/common';

const EventDetails = ({ record }: { record?: Record<string, any> }) => {
  const translate = useTranslate();
  const { circles } = useCircles();
  const circle = circles.find(circle => circle.id === record?.['pair:concerns']);
  return (
    <>
      <Descriptions column={1}>
        {circle && (
          <Descriptions.Item label={translate('app.common.circle')}>
            <CircleTags circles={[circle]} />
          </Descriptions.Item>
        )}
        <Descriptions.Item label={translate('app.events.start')}>
          {record?.startTime && <DateField value={record.startTime} format="LLL" />}
        </Descriptions.Item>
        {record?.endTime && (
          <Descriptions.Item label={translate('app.events.end')}>
            <DateField value={record.endTime} format="LLL" />
          </Descriptions.Item>
        )}
      </Descriptions>
      <MarkdownField value={record?.content} />
    </>
  );
};

export default EventDetails;
