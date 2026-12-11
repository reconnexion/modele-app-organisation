import { Result } from 'antd';
import { useTranslate } from '@refinedev/core';

export const NotConfiguredPage = () => {
  const translate = useTranslate();
  return <Result status="info" title={translate('apods.configure.notConfigured')} />;
};
