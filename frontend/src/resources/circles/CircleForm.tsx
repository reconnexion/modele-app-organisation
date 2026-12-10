import { useMemo } from 'react';
import { useTranslate } from '@refinedev/core';
import { Form, Input, Select, type FormProps } from 'antd';
import { arrayOf } from '@activitypods/refine-providers';
import MarkdownInput from '../../common/MarkdownInput';
import { circleOptions, getDescendants, useCircles } from './common';
import { MemberSelect } from '../members/common';

const CircleForm = ({ circleId, ...formProps }: FormProps & { circleId?: string }) => {
  const translate = useTranslate();
  const { circles } = useCircles();
  // A circle cannot be part of itself or of one of its sub-circles
  const parentOptions = useMemo(() => circleOptions(circles, getDescendants(circles, circleId)), [circles, circleId]);

  return (
    <Form {...formProps} layout="vertical">
      <Form.Item label={translate('app.common.name')} name="pair:label" rules={[{ required: true, whitespace: true }]}>
        <Input />
      </Form.Item>
      <Form.Item label={translate('app.circles.partOf')} name="pair:partOf">
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          options={parentOptions}
          placeholder={translate('app.common.noCircle')}
        />
      </Form.Item>
      <Form.Item label={translate('app.circles.leadBy')} name="hc:leadBy">
        <MemberSelect />
      </Form.Item>
      <Form.Item label={translate('app.circles.affiliates')} name="pair:affiliates">
        <MemberSelect multiple />
      </Form.Item>
      <Form.Item label={translate('app.circles.purpose')} name="hc:purpose">
        <MarkdownInput />
      </Form.Item>
      <Form.Item label={translate('app.circles.accountabilities')} name="hc:accountabilities">
        <MarkdownInput />
      </Form.Item>
      <Form.Item label={translate('app.circles.domain')} name="hc:domain">
        <Input />
      </Form.Item>
      <Form.Item
        label={translate('app.circles.channels')}
        name="pair:homePage"
        extra={translate('app.circles.channelsHelp')}
        getValueProps={value => ({ value: arrayOf(value) })}
        rules={[
          {
            validator: (_, value) =>
              arrayOf<string>(value).every(url => URL.canParse(url))
                ? Promise.resolve()
                : Promise.reject(new Error(translate('app.circles.invalidChannel')))
          }
        ]}
      >
        <Select mode="tags" open={false} tokenSeparators={[' ', ',', '\n']} suffixIcon={null} />
      </Form.Item>
    </Form>
  );
};

export default CircleForm;
