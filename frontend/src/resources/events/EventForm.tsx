import { useTranslate } from '@refinedev/core';
import { DatePicker, Form, Input, Select, type FormProps } from 'antd';
import { circleOptions, useCircles } from '../circles/common';
import dayjs from 'dayjs';
import MarkdownInput from '../../common/MarkdownInput';
import { WebPageInput } from '../../common/WebPage';

// Stored as ISO strings, edited as dayjs objects
const dateProps = {
  getValueProps: (value?: string) => ({ value: value && dayjs(value) }),
  normalize: (value?: dayjs.Dayjs) => value?.toISOString()
};

const EventForm = (formProps: FormProps) => {
  const translate = useTranslate();
  const { circles } = useCircles();
  return (
    <Form {...formProps} layout="vertical">
      <Form.Item label={translate('app.common.title')} name="name" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label={translate('app.common.circle')} name="pair:concerns">
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          options={circleOptions(circles)}
          placeholder={translate('app.common.noCircle')}
        />
      </Form.Item>
      <Form.Item label={translate('app.events.start')} name="startTime" rules={[{ required: true }]} {...dateProps}>
        <DatePicker showTime format="LLL" style={{ width: 260 }} />
      </Form.Item>
      <Form.Item
        label={translate('app.events.end')}
        name="endTime"
        dependencies={['startTime']}
        rules={[
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || !getFieldValue('startTime') || value >= getFieldValue('startTime')
                ? Promise.resolve()
                : Promise.reject(new Error(translate('app.events.endBeforeStart')))
          })
        ]}
        {...dateProps}
      >
        <DatePicker showTime format="LLL" style={{ width: 260 }} />
      </Form.Item>
      <Form.Item label={translate('app.common.description')} name="content">
        <MarkdownInput rows={8} />
      </Form.Item>
      {/* By default, ActivityStreams considers the content as HTML */}
      <Form.Item name="mediaType" initialValue="text/markdown" hidden>
        <Input />
      </Form.Item>
      <WebPageInput name="url" />
    </Form>
  );
};

export default EventForm;
