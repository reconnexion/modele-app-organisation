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
  const { circles } = useCircles();
  return (
    <Form {...formProps} layout="vertical">
      <Form.Item label="Titre" name="name" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label="Cercle" name="pair:concerns">
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          options={circleOptions(circles)}
          placeholder="Aucun cercle"
        />
      </Form.Item>
      <Form.Item label="Début" name="startTime" rules={[{ required: true }]} {...dateProps}>
        <DatePicker showTime format="LLL" style={{ width: 260 }} />
      </Form.Item>
      <Form.Item
        label="Fin"
        name="endTime"
        dependencies={['startTime']}
        rules={[
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || !getFieldValue('startTime') || value >= getFieldValue('startTime')
                ? Promise.resolve()
                : Promise.reject(new Error("L'événement doit se terminer après son début"))
          })
        ]}
        {...dateProps}
      >
        <DatePicker showTime format="LLL" style={{ width: 260 }} />
      </Form.Item>
      <Form.Item label="Description" name="content">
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
