import type { ReactNode } from 'react';
import { useGetIdentity, useLogout, useTranslate } from '@refinedev/core';
import type { Identity } from '@activitypods/refine-providers';
import { useGroupMembership, type GroupMembershipStatus } from '@activitypods/refine-hooks';
import { JoinGroupButton } from '@activitypods/refine-antd';
import { Avatar, Button, Card, Space, Spin, Typography } from 'antd';
import { useNavigate } from 'react-router';
import type { AppStatus } from '../useAppStatus';
import type { AppSettings } from '../useAppSettings';

export type Access = 'loading' | 'granted' | 'login' | 'membership';

// If the app requires a login, only the members of the group can use it
export const useAccess = (status: AppStatus): Access => {
  const { data: identity, isLoading } = useGetIdentity<Identity>();
  const membership = useGroupMembership(status.requireLogin && identity ? status.storageWebId : undefined);

  if (!status.requireLogin) return 'granted';
  if (isLoading) return 'loading';
  if (!identity) return 'login';
  if (membership.isLoading) return 'loading';
  return membership.status === 'member' ? 'granted' : 'membership';
};

const MEMBERSHIP_MESSAGES: Record<Exclude<GroupMembershipStatus, 'member'>, string> = {
  'can-join': 'app.access.canJoin',
  'can-request': 'app.access.canRequest',
  requested: 'app.access.requested',
  invited: 'app.access.invited',
  closed: 'app.access.closed'
};

const AccessCard = ({ settings, children }: { settings: AppSettings; children: ReactNode }) => (
  <div style={{ maxWidth: 520, margin: '64px auto', padding: '0 16px' }}>
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%', textAlign: 'center' }}>
        {settings.thumbnail && <Avatar shape="square" size={72} src={settings.thumbnail} />}
        <Typography.Title level={3} style={{ margin: 0 }}>
          {settings.name}
        </Typography.Title>
        {settings.description && <Typography.Paragraph type="secondary">{settings.description}</Typography.Paragraph>}
        {children}
      </Space>
    </Card>
  </div>
);

const AccessScreen = ({ access, status, settings }: { access: Access; status: AppStatus; settings: AppSettings }) => {
  const translate = useTranslate();
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const { status: membership } = useGroupMembership(access === 'membership' ? status.storageWebId : undefined);

  if (access === 'loading') return <Spin style={{ display: 'block', margin: '64px auto' }} />;

  if (access === 'login') {
    return (
      <AccessCard settings={settings}>
        <Typography.Paragraph>{translate('app.access.login')}</Typography.Paragraph>
        <Button type="primary" size="large" onClick={() => navigate('/login')}>
          {translate('app.common.login')}
        </Button>
      </AccessCard>
    );
  }

  return (
    <AccessCard settings={settings}>
      <Typography.Paragraph>
        {translate(MEMBERSHIP_MESSAGES[membership && membership !== 'member' ? membership : 'closed'])}
      </Typography.Paragraph>
      <Space wrap style={{ justifyContent: 'center' }}>
        {status.storageWebId && <JoinGroupButton groupWebId={status.storageWebId} type="primary" size="large" />}
        <Button size="large" onClick={() => logout()}>
          {translate('app.common.logout')}
        </Button>
      </Space>
    </AccessCard>
  );
};

export default AccessScreen;
