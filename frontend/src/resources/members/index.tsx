import { useState } from 'react';
import { useGetIdentity, useList, useNavigation, useOne, useResourceParams, useShow, useTranslate } from '@refinedev/core';
import type { Identity } from '@activitypods/refine-providers';
import { useAccessNeed, useGroupMembership } from '@activitypods/refine-hooks';
import { Alert, Avatar, Button, Descriptions, Empty, List, Space, Typography } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { ShowSide } from '../../layout/SidePanels';
import { useAppStatusContext } from '../../useAppStatus';

type Profile = Record<string, any>;

export const getProfileName = (profile?: Profile) =>
  profile?.['vcard:fn'] ||
  [profile?.['vcard:given-name'], profile?.['vcard:family-name']].filter(Boolean).join(' ') ||
  undefined;

const getPhoto = (profile?: Profile): string | undefined => {
  const photo = profile?.['vcard:photo'];
  return typeof photo === 'string' ? photo : photo?.id;
};

export const ProfileAvatar = ({ profile, size }: { profile?: Profile; size?: number | 'small' }) => (
  <Avatar size={size} src={getPhoto(profile)} icon={!getPhoto(profile) && <UserOutlined />} />
);

const dismissedKey = (groupWebId?: string) => `members.suggestionDismissed|${groupWebId}`;

/**
 * Suggests to the members who haven't shared a profile yet to choose one, or shows the one they shared.
 * Only the authorization agent of the user lists their profiles and shares the chosen one.
 */
export const ProfileSuggestion = ({ inList }: { inList?: boolean }) => {
  const translate = useTranslate();
  const { status } = useAppStatusContext();
  const groupWebId = status?.storageWebId;
  const { status: membership } = useGroupMembership(groupWebId);
  const { accessNeed, isGranted, isLoading, requestAccess } = useAccessNeed('profiles');
  const { result: profile } = useOne({
    resource: 'profiles',
    liveMode: 'off',
    queryOptions: { enabled: isGranted }
  });
  const [dismissed, setDismissed] = useState(() => !!localStorage.getItem(dismissedKey(groupWebId)));

  if (membership !== 'member' || isLoading || !accessNeed) return null;

  if (isGranted) {
    if (!inList) return null;
    return (
      <Space style={{ marginBottom: 16 }}>
        <Typography.Text type="secondary">
          {translate('app.members.sharedProfile', { label: profile?.['skos:prefLabel'] ?? getProfileName(profile) })}
        </Typography.Text>
        <Button size="small" onClick={requestAccess}>
          {translate('app.members.changeProfile')}
        </Button>
      </Space>
    );
  }

  // Shown on every tab until dismissed, and always in the list of members
  if (dismissed && !inList) return null;
  // The authorization agent makes the profile as public as the profiles of the group
  const isPublic = !!status?.publicProfiles;
  return (
    <Alert
      type="info"
      showIcon
      banner={!inList}
      style={inList ? { marginBottom: 16 } : undefined}
      message={translate(isPublic ? 'app.members.suggestionPublic' : 'app.members.suggestion')}
      description={inList ? translate('app.members.suggestionHelp') : undefined}
      action={
        <Space>
          <Button type="primary" size="small" onClick={requestAccess}>
            {translate('app.members.chooseProfile')}
          </Button>
          {!inList && (
            <Button
              size="small"
              onClick={() => {
                localStorage.setItem(dismissedKey(groupWebId), '1');
                setDismissed(true);
              }}
            >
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
  const { result, query } = useList({ resource: 'profiles', pagination: { mode: 'off' } });
  const profiles = [...result.data].sort((a, b) =>
    (getProfileName(a) ?? '').localeCompare(getProfileName(b) ?? '', undefined, { sensitivity: 'base' })
  );

  return (
    <>
      <ProfileSuggestion inList />
      <List
        loading={query.isLoading}
        dataSource={profiles}
        locale={{ emptyText: <Empty description={translate('app.members.noMember')} /> }}
        renderItem={profile => (
          <List.Item
            onClick={() => show('profiles', profile.id!)}
            style={{
              cursor: 'pointer',
              paddingInline: 12,
              background: profile.id === id ? '#e6f7f1' : undefined
            }}
          >
            <List.Item.Meta
              avatar={<ProfileAvatar profile={profile} />}
              title={getProfileName(profile)}
              description={
                profile['vcard:note'] && (
                  <Typography.Paragraph ellipsis={{ rows: 2 }} type="secondary" style={{ marginBottom: 0 }}>
                    {profile['vcard:note']}
                  </Typography.Paragraph>
                )
              }
            />
          </List.Item>
        )}
      />
    </>
  );
};

export const MemberShow = () => {
  const translate = useTranslate();
  const { data: identity } = useGetIdentity<Identity>();
  const { result: profile, query } = useShow();

  return (
    <ShowSide isLoading={query.isLoading} title={getProfileName(profile)}>
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <ProfileAvatar profile={profile} size={96} />
        <Descriptions column={1} colon={false}>
          {profile?.['vcard:note'] && (
            <Descriptions.Item label={translate('app.members.note')}>
              <Typography.Paragraph style={{ whiteSpace: 'pre-line', marginBottom: 0 }}>
                {profile['vcard:note']}
              </Typography.Paragraph>
            </Descriptions.Item>
          )}
          {profile?.describes && identity && (
            <Descriptions.Item label={translate('app.members.webId')}>
              <Typography.Text copyable>{profile.describes}</Typography.Text>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Space>
    </ShowSide>
  );
};
