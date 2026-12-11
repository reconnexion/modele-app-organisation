import { Refine, Authenticated } from '@refinedev/core';
import { useNotificationProvider, ErrorComponent } from '@refinedev/antd';
import routerProvider, { CatchAllNavigate, DocumentTitleHandler, NavigateToResource } from '@refinedev/react-router';
import {
  AppStorageAccessScreen,
  AppStorageConfigurePage,
  AppStorageLoginCallbackPage,
  LoginPage
} from '@activitypods/refine-antd';
import {
  AppSettingsContext,
  AppStorageStatusContext,
  useAppSettings,
  useAppStorageAccess,
  useAppStorageStatus,
  type AppSettings,
  type AppStorageStatus
} from '@activitypods/refine-hooks';
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from 'react-router';
import { useEffect, useMemo } from 'react';
import { App as AntdApp, ConfigProvider, Result, Spin } from 'antd';
import Icon, { CalendarOutlined, CheckSquareOutlined, FileTextOutlined, TeamOutlined } from '@ant-design/icons';

import '@ant-design/v5-patch-for-react-19';
import '@refinedev/antd/dist/reset.css';

import { authProvider, createProviders, DEFAULT_POD_PROVIDER } from './providers';
import Layout, { PRIMARY_COLOR } from './layout/Layout';
import SplitView from './layout/SplitView';
import { antdLocale, i18nProvider, locale, translate } from './i18n';
import { NotConfiguredPage } from './pages/NotConfiguredPage';
import EventCalendar from './resources/events/EventCalendar';
import EventCreate from './resources/events/EventCreate';
import EventEdit from './resources/events/EventEdit';
import EventShow from './resources/events/EventShow';
import { CircleCreate, CircleEdit, CircleList, CircleShow } from './resources/circles';
import { DocumentCreate, DocumentEdit, DocumentList, DocumentShow } from './resources/documents';
import { TaskCreate, TaskEdit, TaskList, TaskShow } from './resources/tasks';
import { MemberList, MemberShow } from './resources/members';
import manifest from '../app-manifest.json';

const CircleIcon = () => (
  <Icon
    component={() => (
      <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="9" />
      </svg>
    )}
  />
);

const getAppName = (settings: AppSettings) => settings.name ?? manifest.name;

const PublicLayout = ({ status, settings }: { status: AppStorageStatus; settings: AppSettings }) => {
  const access = useAppStorageAccess(status);
  return (
    <Layout
      groupWebId={status.storageWebId}
      appName={getAppName(settings)}
      appIcon={settings.thumbnail}
      restricted={access !== 'granted'}
    >
      {access === 'granted' ? (
        <Outlet />
      ) : (
        <AppStorageAccessScreen access={access} status={status} settings={{ ...settings, name: getAppName(settings) }} />
      )}
    </Layout>
  );
};

const AuthenticatedLayout = () => (
  <Authenticated key="authenticated-routes" fallback={<CatchAllNavigate to="/login" />}>
    <Outlet />
  </Authenticated>
);

// Read on each navigation, as the routes are not rendered again
const LoginRoute = ({ storageWebId }: { storageWebId?: string }) => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  return params.has('code') || params.has('register_app') ? (
    <AppStorageLoginCallbackPage configured storageWebId={storageWebId} />
  ) : (
    <LoginPage defaultPodProvider={DEFAULT_POD_PROVIDER} />
  );
};

// The show, create and edit pages are displayed next to the list
const resourceRoutes = (
  name: string,
  pages: { list: ReactNode; show: ReactNode; create: ReactNode; edit: ReactNode }
) => (
  <Route path={`/${name}`} element={<SplitView list={pages.list} />}>
    <Route path="show/:id" element={pages.show} />
    <Route element={<AuthenticatedLayout />}>
      <Route path="create" element={pages.create} />
      <Route path="edit/:id" element={pages.edit} />
    </Route>
  </Route>
);

const AppRoutes = ({ status, settings }: { status: AppStorageStatus; settings: AppSettings }) => (
  <Routes>
    <Route
      path="/configure"
      element={
        status.configured ? (
          <Navigate to="/" replace />
        ) : (
          <AppStorageConfigurePage
            defaultPodProvider={DEFAULT_POD_PROVIDER}
            defaultDescription={manifest.description[locale]}
          />
        )
      }
    />
    {status.configured ? (
      <>
        {/* The public data can be seen without being logged in */}
        <Route element={<PublicLayout status={status} settings={settings} />}>
          <Route index element={<NavigateToResource resource="circles" />} />
          {resourceRoutes('circles', {
            list: <CircleList />,
            show: <CircleShow />,
            create: <CircleCreate />,
            edit: <CircleEdit />
          })}
          {resourceRoutes('events', {
            list: <EventCalendar />,
            show: <EventShow />,
            create: <EventCreate />,
            edit: <EventEdit />
          })}
          {resourceRoutes('tasks', {
            list: <TaskList />,
            show: <TaskShow />,
            create: <TaskCreate />,
            edit: <TaskEdit />
          })}
          {resourceRoutes('documents', {
            list: <DocumentList />,
            show: <DocumentShow />,
            create: <DocumentCreate />,
            edit: <DocumentEdit />
          })}
          <Route path="/profiles" element={<SplitView list={<MemberList />} />}>
            <Route path="show/:id" element={<MemberShow />} />
          </Route>
          <Route
            path="*"
            element={
              <div style={{ padding: 24 }}>
                <ErrorComponent />
              </div>
            }
          />
        </Route>
        <Route path="/login" element={<LoginRoute storageWebId={status.storageWebId} />} />
      </>
    ) : (
      <>
        <Route path="/login" element={<AppStorageLoginCallbackPage configured={false} />} />
        <Route path="*" element={<NotConfiguredPage />} />
      </>
    )}
  </Routes>
);

const crudRoutes = (name: string) => ({
  name,
  list: `/${name}`,
  show: `/${name}/show/:id`,
  create: `/${name}/create`,
  edit: `/${name}/edit/:id`
});

const App = () => {
  const { status, setStatus, error: statusError } = useAppStorageStatus();
  const { settings, setSettings, error: settingsError } = useAppSettings();
  const error = statusError ?? settingsError;
  const loaded = !!status;
  // Not created again when the settings change
  const providers = useMemo(
    () => (loaded ? createProviders(status?.storageWebId) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loaded, status?.storageWebId]
  );

  useEffect(() => {
    if (!settings?.thumbnail) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]') ?? document.createElement('link');
    link.rel = 'icon';
    link.href = settings.thumbnail;
    document.head.appendChild(link);
  }, [settings?.thumbnail]);

  return (
    <AppStorageStatusContext.Provider value={{ status, setStatus }}>
      <AppSettingsContext.Provider value={{ settings, setSettings }}>
      <BrowserRouter>
        <ConfigProvider
          theme={{ token: { colorPrimary: PRIMARY_COLOR, colorLink: PRIMARY_COLOR } }}
          locale={antdLocale}
        >
          <AntdApp>
            {error ? (
              <Result status="error" title={error.message} />
            ) : !status || !settings || !providers ? (
              <Spin fullscreen />
            ) : (
              <Refine
                authProvider={authProvider}
                dataProvider={providers.dataProvider}
                accessControlProvider={providers.accessControlProvider}
                liveProvider={providers.liveProvider}
                routerProvider={routerProvider}
                i18nProvider={i18nProvider}
                resources={[
                  {
                    ...crudRoutes('circles'),
                    meta: { label: translate('app.resources.circles'), icon: <CircleIcon />, canDelete: true }
                  },
                  {
                    name: 'profiles',
                    list: '/profiles',
                    show: '/profiles/show/:id',
                    meta: { label: translate('app.resources.members'), icon: <TeamOutlined /> }
                  },
                  {
                    ...crudRoutes('events'),
                    meta: { label: translate('app.resources.events'), icon: <CalendarOutlined />, canDelete: true }
                  },
                  {
                    ...crudRoutes('tasks'),
                    meta: { label: translate('app.resources.tasks'), icon: <CheckSquareOutlined />, canDelete: true }
                  },
                  {
                    ...crudRoutes('documents'),
                    meta: { label: translate('app.resources.documents'), icon: <FileTextOutlined />, canDelete: true }
                  }
                ]}
                notificationProvider={useNotificationProvider}
                options={{
                  syncWithLocation: true,
                  disableTelemetry: true,
                  liveMode: 'auto'
                }}
              >
                <AppRoutes status={status} settings={settings} />
                <DocumentTitleHandler handler={() => getAppName(settings)} />
              </Refine>
            )}
          </AntdApp>
        </ConfigProvider>
      </BrowserRouter>
      </AppSettingsContext.Provider>
    </AppStorageStatusContext.Provider>
  );
};

export default App;
