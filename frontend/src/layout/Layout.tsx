import { useState, type ReactNode } from 'react';
import { useGetIdentity, useLogout, useMenu, useResourceParams, useTranslate } from '@refinedev/core';
import { CreateButton } from '@refinedev/antd';
import type { Identity } from '@activitypods/refine-providers';
import { useAccessControlRefresh, useGroupMembership } from '@activitypods/refine-hooks';
import { AppSettingsModal, JoinGroupButton, ShareButton } from '@activitypods/refine-antd';
import { App, Avatar, Button, Dropdown, Empty, Grid, Layout as AntdLayout, Space, Tabs, Typography } from 'antd';
import { LogoutOutlined, SettingOutlined, UserDeleteOutlined, UserOutlined } from '@ant-design/icons';
import { Navigate, useNavigate } from 'react-router';
import { clientId } from 'virtual:app-manifest';
import { TABS_HEIGHT } from './SplitView';
import useListable from '../common/useListable';
import { ProfileSuggestion } from '../resources/members';
import { getPhoto, getProfileName, useMembers } from '../resources/members/common';
import { locale } from '../i18n';
import manifest from '../../app-manifest.json';

export const PRIMARY_COLOR = '#21b082';

const ADMIN_RIGHTS = ['interop:ManageRoles', 'http://www.w3.org/ns/solid/interop#ManageRoles'];

const UserMenu = ({ identity, groupWebId }: { identity?: Identity; groupWebId?: string }) => {
  const translate = useTranslate();
  const { mutate: logout } = useLogout();
  const { modal } = App.useApp();
  const { status, leave, membership } = useGroupMembership(groupWebId);
  const isAdmin = membership?.specialRights.some(right => ADMIN_RIGHTS.includes(right));
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The profile shared with the organization, rather than the one of the WebID
  const { byWebId } = useMembers();
  const profile = identity && byWebId.get(identity.id);
  const name = getProfileName(profile) ?? identity?.name;
  const avatar = getPhoto(profile) ?? identity?.avatar;

  const confirmLeave = () =>
    modal.confirm({
      title: translate('app.layout.leaveGroupConfirm'),
      content: translate('app.layout.leaveGroupContent'),
      okText: translate('app.layout.leave'),
      okButtonProps: { danger: true },
      cancelText: translate('buttons.cancel'),
      onOk: () => leave()
    });

  return (
    <>
      <AppSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        defaultName={manifest.name}
        defaultDescription={manifest.description[locale]}
      />
      <Dropdown
        trigger={['click']}
        menu={{
          items: [
            { key: 'name', label: name, disabled: true },
            { type: 'divider' },
            ...(isAdmin
              ? [
                  {
                    key: 'settings',
                    label: translate('app.layout.settings'),
                    icon: <SettingOutlined />,
                    onClick: () => setSettingsOpen(true)
                  }
                ]
              : []),
            ...(status === 'member'
              ? [
                  {
                    key: 'leave',
                    label: translate('app.layout.leaveGroup'),
                    icon: <UserDeleteOutlined />,
                    onClick: confirmLeave
                  }
                ]
              : []),
            { key: 'logout', label: translate('app.common.logout'), icon: <LogoutOutlined />, onClick: () => logout() }
          ]
        }}
      >
        <Avatar
          src={avatar}
          icon={!avatar && <UserOutlined />}
          style={{ cursor: 'pointer', border: '2px solid rgba(255,255,255,0.8)' }}
        />
      </Dropdown>
    </>
  );
};

// One tab per resource, with the buttons acting on the current one
const TabsMenu = () => {
  const translate = useTranslate();
  const navigate = useNavigate();
  const screens = Grid.useBreakpoint();
  const { menuItems } = useMenu();
  const { resource } = useResourceParams();
  const listable = useListable(menuItems.map(item => item.name));
  const items = menuItems.filter(item => listable?.includes(item.name));

  return (
    <Tabs
      activeKey={resource?.name}
      onChange={key => navigate(items.find(item => item.name === key)!.route!)}
      tabBarStyle={{ margin: 0, height: TABS_HEIGHT }}
      items={items.map(item => ({
        key: item.name,
        label: screens.sm ? item.label : undefined,
        icon: item.icon
      }))}
      tabBarExtraContent={
        resource &&
        listable?.includes(resource.name) && (
          <Space>
            <ShareButton clientId={clientId} resource={resource.name}>
              {screens.sm && translate('app.layout.permissions')}
            </ShareButton>
            {resource.create && <CreateButton resource={resource.name} hideText={!screens.sm} />}
          </Space>
        )
      }
    />
  );
};

// The tabs whose data cannot be read are hidden, so are their pages
const ListableContent = ({ children }: { children: ReactNode }) => {
  const translate = useTranslate();
  const { menuItems } = useMenu();
  const { resource } = useResourceParams();
  const listable = useListable(menuItems.map(item => item.name));

  if (!listable || !resource || listable.includes(resource.name)) return children;
  const first = menuItems.find(item => listable.includes(item.name));
  if (first?.route) return <Navigate to={first.route} replace />;
  return <Empty style={{ padding: 48 }} description={translate('app.layout.noAccessibleData')} />;
};

const Layout = ({
  children,
  groupWebId,
  appName,
  appIcon,
  restricted
}: {
  children: ReactNode;
  groupWebId?: string;
  appName: string;
  appIcon?: string;
  // Shown to the visitors who cannot use the app, without the tabs
  restricted?: boolean;
}) => {
  const { data: identity } = useGetIdentity<Identity>();
  const translate = useTranslate();
  const navigate = useNavigate();
  const { resource } = useResourceParams();
  useAccessControlRefresh();
  // On large screens, the list and the panel scroll on their own, so that the panel always fits the screen
  const screens = Grid.useBreakpoint();
  const fitScreen = !restricted && screens.md;

  return (
    <AntdLayout
      style={
        fitScreen
          ? { height: '100dvh', overflow: 'hidden', background: '#fff' }
          : { minHeight: '100dvh', background: '#fff' }
      }
    >
      <AntdLayout.Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          height: 48,
          padding: '0 16px',
          backgroundImage: `radial-gradient(circle at 50% 14em, #71C252 0%, ${PRIMARY_COLOR} 100%)`
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, lineHeight: 1, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          {appIcon && <Avatar shape="square" src={appIcon} style={{ flexShrink: 0, background: '#fff' }} />}
          <Typography.Text strong ellipsis style={{ fontSize: 20, lineHeight: 1.4, color: '#fff' }}>
            {appName}
          </Typography.Text>
        </div>
        {identity ? (
          <Space size={12}>
            {groupWebId && !restricted && <JoinGroupButton groupWebId={groupWebId} />}
            <UserMenu identity={identity} groupWebId={groupWebId} />
          </Space>
        ) : (
          !restricted && <Button onClick={() => navigate('/login')}>{translate('app.common.login')}</Button>
        )}
      </AntdLayout.Header>
      {!restricted && (
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            padding: '0 16px',
            background: '#eeeeee',
            borderBottom: '1px solid #e0e0e0'
          }}
        >
          <TabsMenu />
        </div>
      )}
      {!restricted && identity && resource?.name !== 'profiles' && <ProfileSuggestion />}
      <AntdLayout.Content
        style={
          restricted
            ? undefined
            : {
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                ...(fitScreen && { minHeight: 0, overflowY: 'auto' })
              }
        }
      >
        {restricted ? children : <ListableContent>{children}</ListableContent>}
      </AntdLayout.Content>
    </AntdLayout>
  );
};

export default Layout;
