import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslate } from '@refinedev/core';
import { resolveAuthAgent, type AuthSession } from '@activitypods/refine-providers';
import { clientId } from 'virtual:app-manifest';
import { Alert, Avatar, Button, Card, Checkbox, Form, Input, Space, Spin, Steps, Typography } from 'antd';
import { authProvider, DEFAULT_POD_PROVIDER } from '../providers';
import { ensureRegistration } from '../registration';
import { locale, translate as t } from '../i18n';
import manifest from '../../app-manifest.json';

// The data space created on the Pod provider, until the app is registered on it
const PENDING_STORAGE_KEY = 'configure.pendingStorage';

const DEFAULT_DESCRIPTION = manifest.description[locale];

interface AppInfo {
  name?: string;
  description?: string;
  thumbnail?: string;
}

const getAuthorizeEndpoint = async (session: AuthSession): Promise<string> => {
  const { authAgent } = await resolveAuthAgent(session.webId, session.token);
  return authAgent['interop:hasAuthorizationRedirectEndpoint'];
};

const goToGroupSelection = async (session: AuthSession) => {
  // The group selection page is on the same frontend as the authorization page
  // It goes directly to the group creation if the user manages no group
  const url = new URL('/groups/select', await getAuthorizeEndpoint(session));
  url.searchParams.set('redirect', `${window.location.origin}/configure`);
  url.searchParams.set('id', t('app.configure.defaultGroupId'));
  url.searchParams.set('name', t('app.configure.defaultGroupName'));
  url.searchParams.set('type', 'foaf:Organization');
  window.location.href = url.toString();
};

// The access needs of the app target the storage of the group
// Without name, the backend returns the one of the group
const prepareStorage = async (
  storageWebId: string,
  info?: { name: string; description: string | null; requireLogin: boolean }
) => {
  const response = await fetch('/api/configure/storage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storageWebId, ...info })
  });
  if (!response.ok) throw new Error((await response.json()).message);
  return (await response.json()) as AppInfo;
};

const goToAuthorization = async (session: AuthSession, storageWebId: string) => {
  const url = new URL(await getAuthorizeEndpoint(session));
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('podWebId', storageWebId);
  window.location.href = url.toString();
};

export const ConfigurePage = () => {
  const translate = useTranslate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [podProviderUrl, setPodProviderUrl] = useState(DEFAULT_POD_PROVIDER);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>();
  const session = authProvider.getSession();
  const [pendingStorage, setPendingStorage] = useState(() => localStorage.getItem(PENDING_STORAGE_KEY));
  const [appInfo, setAppInfo] = useState<AppInfo>();
  const handled = useRef(false);

  const run = useCallback(async (action: () => Promise<unknown>) => {
    setIsProcessing(true);
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
      setIsProcessing(false);
    }
  }, []);

  useEffect(() => {
    if (handled.current || !session) return;
    const group = searchParams.get('group');

    if (group) {
      // Back from the group selection or creation page
      localStorage.setItem(PENDING_STORAGE_KEY, group);
      setPendingStorage(group);
      setAppInfo(undefined);
      setSearchParams({}, { replace: true });
    } else if (searchParams.has('registered') && pendingStorage) {
      // Back from the authorization page
      handled.current = true;
      run(async () => {
        const response = await fetch('/api/configure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ storageWebId: pendingStorage })
        });
        if (!response.ok) throw new Error((await response.json()).message);
        localStorage.removeItem(PENDING_STORAGE_KEY);
        // The registration on the personal pod predates the storage, so its grants must be upgraded
        if (await ensureRegistration()) window.location.href = '/';
      });
    }
  }, [session, searchParams, setSearchParams, pendingStorage, run]);

  useEffect(() => {
    if (!session || !pendingStorage || appInfo || searchParams.has('group') || searchParams.has('registered')) return;
    prepareStorage(pendingStorage)
      .then(setAppInfo)
      .catch(e => setError(e.message));
  }, [session, pendingStorage, appInfo, searchParams]);

  const authorize = (values: { name: string; description: string; requireLogin: boolean }) =>
    run(async () => {
      const description = values.description?.trim();
      await prepareStorage(pendingStorage!, {
        name: values.name,
        // The manifest has translations of the default description
        description: description && description !== DEFAULT_DESCRIPTION ? description : null,
        requireLogin: values.requireLogin
      });
      await goToAuthorization(session!, pendingStorage!);
    });

  const startOver = () => {
    localStorage.removeItem(PENDING_STORAGE_KEY);
    window.location.href = '/configure';
  };

  const current = !session ? 0 : pendingStorage ? 2 : 1;

  return (
    <div style={{ maxWidth: 640, margin: '64px auto', padding: '0 16px' }}>
      <Card title={translate('app.configure.title')}>
        <Steps
          current={current}
          size="small"
          style={{ marginBottom: 24 }}
          items={[
            { title: translate('app.configure.podProvider') },
            { title: translate('app.configure.storage') },
            { title: translate('app.configure.authorization') }
          ]}
        />

        {error && (
          <Alert
            type="error"
            message={error}
            style={{ marginBottom: 16 }}
            action={
              <Button size="small" onClick={startOver}>
                {translate('app.configure.startOver')}
              </Button>
            }
          />
        )}

        {isProcessing ? (
          <div style={{ textAlign: 'center' }}>
            <Spin />
          </div>
        ) : current === 0 ? (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Typography.Paragraph>{translate('app.configure.podProviderIntro')}</Typography.Paragraph>
            <Input value={podProviderUrl} onChange={e => setPodProviderUrl(e.target.value)} />
            <Space>
              <Button
                type="primary"
                onClick={() => run(() => authProvider.login({ issuer: podProviderUrl, redirect: '/configure' }))}
              >
                {translate('app.common.login')}
              </Button>
              <Button
                onClick={() => run(() => authProvider.register!({ issuer: podProviderUrl, redirect: '/configure' }))}
              >
                {translate('app.configure.signup')}
              </Button>
            </Space>
          </Space>
        ) : current === 1 ? (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Typography.Paragraph>
              {translate('app.configure.loggedInAs')} <Typography.Text code>{session!.webId}</Typography.Text>.{' '}
              {translate('app.configure.storageIntro')}
            </Typography.Paragraph>
            <Space>
              <Button type="primary" onClick={() => run(() => goToGroupSelection(session!))}>
                {translate('app.configure.chooseStorage')}
              </Button>
              <Button onClick={() => authProvider.logout({}).then(() => window.location.reload())}>
                {translate('app.configure.switchAccount')}
              </Button>
            </Space>
          </Space>
        ) : !appInfo ? (
          !error && (
            <div style={{ textAlign: 'center' }}>
              <Spin />
            </div>
          )
        ) : (
          <Form
            layout="vertical"
            initialValues={{
              name: appInfo.name,
              description: appInfo.description ?? DEFAULT_DESCRIPTION,
              requireLogin: true
            }}
            onFinish={authorize}
          >
            <Typography.Paragraph>
              {translate('app.configure.authorizationIntro')} <Typography.Text code>{pendingStorage}</Typography.Text>.
            </Typography.Paragraph>
            <Form.Item name="name" label={translate('app.common.name')} rules={[{ required: true, whitespace: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="description" label={translate('app.common.description')}>
              <Input.TextArea autoSize={{ minRows: 2 }} />
            </Form.Item>
            <Form.Item label={translate('app.configure.icon')} extra={translate('app.configure.iconHelp')}>
              {appInfo.thumbnail ? (
                <Avatar shape="square" size={64} src={appInfo.thumbnail} />
              ) : (
                <Typography.Text type="secondary">{translate('app.configure.noIcon')}</Typography.Text>
              )}
            </Form.Item>
            <Form.Item name="requireLogin" valuePropName="checked" extra={translate('app.configure.requireLoginHelp')}>
              <Checkbox>{translate('app.settings.requireLogin')}</Checkbox>
            </Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {translate('app.configure.authorize')}
              </Button>
              <Button onClick={startOver}>{translate('app.configure.startOver')}</Button>
            </Space>
          </Form>
        )}
      </Card>
    </div>
  );
};
