import { useEffect, useState } from 'react';
import {
  useCan,
  useGetIdentity,
  useList,
  useNavigation,
  useOne,
  useResourceParams,
  useShow,
  useTranslate
} from '@refinedev/core';
import { arrayOf, type Identity } from '@activitypods/refine-providers';
import { useAccessNeed, useAppStorageStatusContext, useGroupMembership } from '@activitypods/refine-hooks';
import { Alert, Button, Empty, List, Modal, Space, Table, Typography } from 'antd';
import { Link } from 'react-router';
import Sections from '../../common/Sections';
import { CompactItem } from '../circles/CircleItems';
import { ShowSide } from '../../layout/SidePanels';
import { CircleTags, useCircles } from '../circles/common';
import { StatusTag, useTaskStatuses } from '../tasks/statuses';
import { getProfileName, getWebId, ProfileAvatar, useMembers } from './common';

export { getProfileName, ProfileAvatar } from './common';

const dismissedKey = (groupWebId?: string, suffix = '') => `members.suggestionDismissed${suffix}|${groupWebId}`;

// Whether visitors who are not logged in can read the resource
const useIsPublic = (uri?: string) => {
  const [isPublic, setIsPublic] = useState<boolean>();
  useEffect(() => {
    if (!uri) return;
    fetch(uri, { credentials: 'omit', headers: { Accept: 'application/ld+json' } })
      .then(res => setIsPublic(res.ok))
      .catch(() => setIsPublic(undefined));
  }, [uri]);
  return isPublic;
};

/**
 * Suggests to the members who haven't shared a profile yet to choose one, or shows the one they shared.
 * Only the authorization agent of the user lists their profiles and shares the chosen one.
 */
export const ProfileSuggestion = ({ inList }: { inList?: boolean }) => {
  const translate = useTranslate();
  const { status } = useAppStorageStatusContext();
  const groupWebId = status?.storageWebId;
  const { status: membership } = useGroupMembership(groupWebId);
  const { accessNeed, isGranted: isNeedGranted, isLoading, requestAccess } = useAccessNeed('profiles');
  const { result: grantedProfile } = useOne({
    resource: 'profiles',
    liveMode: 'off',
    queryOptions: { enabled: isNeedGranted }
  });
  // The profile may also have been shared on the join screen of the authorization agent
  const { data: identity } = useGetIdentity<Identity>();
  const { byWebId, isLoading: isLoadingMembers } = useMembers();
  const profile = isNeedGranted ? grantedProfile : identity?.id ? byWebId.get(identity.id) : undefined;
  const isGranted = isNeedGranted || !!profile;
  // The authorization agent makes the profile as public as the profiles of the organization
  const isPublic = !!status?.publicProfiles;
  const profileIsPublic = useIsPublic(isGranted && isPublic ? profile?.id?.toString() : undefined);
  // The profiles were made public after the member shared theirs
  const mustBecomePublic = isGranted && isPublic && profileIsPublic === false;
  const suffix = mustBecomePublic ? '-public' : '';
  const [dismissed, setDismissed] = useState<string[]>(() =>
    ['', '-public', '-modal'].filter(s => localStorage.getItem(dismissedKey(groupWebId, s)))
  );
  const dismiss = (suffix: string) => {
    localStorage.setItem(dismissedKey(groupWebId, suffix), '1');
    setDismissed(current => [...current, suffix]);
  };

  if (membership !== 'member' || isLoading || isLoadingMembers || !accessNeed) return null;

  if (isGranted && !mustBecomePublic) {
    if (!inList) return null;
    return (
      <Space style={{ marginBottom: 16 }}>
        <Typography.Text type="secondary">
          {translate('app.members.sharedProfile', { label: profile?.['skos:prefLabel'] ?? getProfileName(profile) })}
        </Typography.Text>
        <Button
          size="small"
          onClick={() => {
            // Back to the list, as the page of the previous profile won't exist anymore
            window.history.replaceState(null, '', '/profiles');
            requestAccess();
          }}
        >
          {translate('app.members.changeProfile')}
        </Button>
      </Space>
    );
  }

  // Once, after joining the organization
  if (!isGranted && !inList && !dismissed.includes('-modal')) {
    return (
      <Modal
        open
        title={translate('app.members.modalTitle')}
        okText={translate('app.members.chooseProfile')}
        cancelText={translate('app.members.ignore')}
        onOk={requestAccess}
        onCancel={() => dismiss('-modal')}
      >
        <Typography.Paragraph>
          {translate(isPublic ? 'app.members.suggestionPublic' : 'app.members.suggestion')}.
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary">{translate('app.members.suggestionHelp')}</Typography.Paragraph>
      </Modal>
    );
  }

  // Shown on every tab until dismissed, and always in the list of members
  if (dismissed.includes(suffix) && !inList) return null;
  return (
    <Alert
      type="info"
      showIcon
      banner={!inList}
      style={inList ? { marginBottom: 16 } : undefined}
      message={translate(
        mustBecomePublic
          ? 'app.members.suggestionMakePublic'
          : isPublic
            ? 'app.members.suggestionPublic'
            : 'app.members.suggestion'
      )}
      description={
        inList ? translate(mustBecomePublic ? 'app.members.makePublicHelp' : 'app.members.suggestionHelp') : undefined
      }
      action={
        <Space>
          <Button type="primary" size="small" onClick={requestAccess}>
            {translate(mustBecomePublic ? 'app.members.makePublic' : 'app.members.chooseProfile')}
          </Button>
          {!inList && (
            <Button size="small" onClick={() => dismiss(suffix)}>
              {translate('app.members.later')}
            </Button>
          )}
        </Space>
      }
    />
  );
};

export const MemberList = () => {
  const translate = useTranslate();
  const { show } = useNavigation();
  const { id } = useResourceParams();
  const { members, isLoading } = useMembers();

  return (
    <>
      <ProfileSuggestion inList />
      <Table
        loading={isLoading}
        dataSource={members}
        rowKey="id"
        size="middle"
        locale={{ emptyText: <Empty description={translate('app.members.noMember')} /> }}
        onRow={profile => ({
          onClick: () => show('profiles', profile.id!),
          style: { cursor: 'pointer', background: profile.id === id ? '#e6f7f1' : undefined }
        })}
        columns={[
          {
            title: translate('app.common.name'),
            key: 'name',
            render: (_, profile) => (
              <Space>
                <ProfileAvatar profile={profile} size="small" />
                {getProfileName(profile)}
              </Space>
            )
          },
          {
            title: translate('app.members.note'),
            dataIndex: 'vcard:note',
            ellipsis: true
          }
        ]}
      />
    </>
  );
};

// Filtered in memory, like the other links until LDP containers can filter
const MemberTasks = ({ webId }: { webId: string }) => {
  const translate = useTranslate();
  const { showUrl } = useNavigation();
  const { statuses } = useTaskStatuses();
  const { result } = useList({ resource: 'tasks', pagination: { mode: 'off' } });
  const tasks = (result.data ?? []).filter(task => arrayOf(task['pair:assignedTo']).includes(webId));
  if (tasks.length === 0) return <Typography.Text type="secondary">{translate('app.members.noTask')}</Typography.Text>;
  return (
    <List
      size="small"
      split={false}
      style={{ width: '100%' }}
      dataSource={tasks}
      renderItem={task => (
        <CompactItem
          link={<Link to={showUrl('tasks', task.id!)}>{task['pair:label']}</Link>}
          after={<StatusTag statuses={statuses} id={task['pair:hasStatus']} />}
        />
      )}
    />
  );
};

export const MemberShow = () => {
  const translate = useTranslate();
  const { result: profile, query } = useShow();
  const webId = getWebId(profile);
  const { circles } = useCircles();
  const ledCircles = circles.filter(circle => webId && arrayOf(circle['hc:leadBy']).includes(webId));
  const memberOfCircles = circles.filter(circle => webId && arrayOf(circle['pair:affiliates']).includes(webId));
  const { data: canListTasks } = useCan({ resource: 'tasks', action: 'list' });

  return (
    <ShowSide isLoading={query.isLoading} title={getProfileName(profile)} canShare={false}>
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <ProfileAvatar profile={profile} size={96} />
        <Sections>
          {profile?.['vcard:note'] && (
            <Sections.Item label={translate('app.members.note')}>
              <Typography.Paragraph style={{ whiteSpace: 'pre-line', marginBottom: 0 }}>
                {profile['vcard:note']}
              </Typography.Paragraph>
            </Sections.Item>
          )}
          {ledCircles.length > 0 && (
            <Sections.Item label={translate('app.members.leads')}>
              <CircleTags circles={ledCircles} />
            </Sections.Item>
          )}
          {memberOfCircles.length > 0 && (
            <Sections.Item label={translate('app.members.memberOf')}>
              <CircleTags circles={memberOfCircles} />
            </Sections.Item>
          )}
          {webId && canListTasks?.can && (
            <Sections.Item label={translate('app.members.tasks')}>
              <MemberTasks webId={webId} />
            </Sections.Item>
          )}
        </Sections>
      </Space>
    </ShowSide>
  );
};
