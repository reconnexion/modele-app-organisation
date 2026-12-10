import { useMemo } from 'react';
import { useCan, useList, useMany, useNavigation, useTranslate } from '@refinedev/core';
import { Avatar, Select, Space, Tag, type SelectProps } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { Link } from 'react-router';
import { arrayOf } from '@activitypods/refine-providers';

export type Profile = Record<string, any>;

export const getProfileName = (profile?: Profile) =>
  profile?.['vcard:fn'] ||
  [profile?.['vcard:given-name'], profile?.['vcard:family-name']].filter(Boolean).join(' ') ||
  undefined;

export const getPhoto = (profile?: Profile): string | undefined => {
  const photo = profile?.['vcard:photo'];
  return typeof photo === 'string' ? photo : photo?.id;
};

export const ProfileAvatar = ({ profile, size }: { profile?: Profile; size?: number | 'small' }) => (
  <Avatar size={size} src={getPhoto(profile)} icon={!getPhoto(profile) && <UserOutlined />} />
);

// The circles and tasks are linked to the WebIDs, the profiles shared by the members describe them
export const getWebId = (profile?: Profile): string | undefined => {
  const describes = profile?.describes;
  return typeof describes === 'string' ? describes : describes?.id;
};

// A member who hasn't shared a profile, or who left
const getFallbackName = (webId: string) => {
  try {
    const url = new URL(webId);
    return `${url.pathname.split('/').filter(Boolean).pop() ?? url.host}@${url.host}`;
  } catch {
    return webId;
  }
};

// The profiles shared with the organization, sorted by name
export const useMembers = () => {
  const { data: canList } = useCan({ resource: 'profiles', action: 'list' });
  const { result, query } = useList<Profile>({
    resource: 'profiles',
    pagination: { mode: 'off' },
    queryOptions: { enabled: !!canList?.can }
  });
  const members = useMemo(
    () =>
      [...(result.data ?? [])].sort((a, b) =>
        (getProfileName(a) ?? '').localeCompare(getProfileName(b) ?? '', undefined, { sensitivity: 'base' })
      ),
    [result.data]
  );
  const byWebId = useMemo(
    () => new Map(members.filter(getWebId).map(profile => [getWebId(profile)!, profile])),
    [members]
  );
  return { members, byWebId, isLoading: query.isLoading };
};

export const MemberSelect = ({
  value,
  multiple = false,
  ...props
}: SelectProps<string | string[]> & { multiple?: boolean }) => {
  const translate = useTranslate();
  const { members, byWebId } = useMembers();
  const options = [
    ...members
      .filter(getWebId)
      .map(profile => ({ value: getWebId(profile)!, label: getProfileName(profile) ?? getWebId(profile)! })),
    // Not to show the URIs of the people who are already linked
    ...arrayOf<string>(value)
      .filter(webId => !byWebId.has(webId))
      .map(webId => ({ value: webId, label: getFallbackName(webId) }))
  ];
  return (
    <Select
      mode={multiple ? 'multiple' : undefined}
      allowClear
      showSearch
      optionFilterProp="label"
      options={options}
      value={multiple ? arrayOf<string>(value) : arrayOf<string>(value)[0]}
      notFoundContent={translate('app.members.noMember')}
      {...props}
    />
  );
};

export const MemberTags = ({ webIds }: { webIds?: string | string[] }) => {
  const { byWebId, isLoading } = useMembers();
  const { showUrl } = useNavigation();
  // The WebIDs are only fetched for the people who haven't shared a profile with the organization
  const actorIds = isLoading ? [] : arrayOf<string>(webIds).filter(webId => !byWebId.has(webId));
  const { result: actors } = useMany({
    resource: 'actors',
    ids: actorIds,
    liveMode: 'off',
    queryOptions: { enabled: actorIds.length > 0 }
  });
  return (
    <Space size={[0, 8]} wrap>
      {arrayOf<string>(webIds).map(webId => {
        const profile = byWebId.get(webId);
        if (!profile) {
          const actor = actors.data?.find(actor => actor.id === webId);
          const icon = actor?.icon?.url ?? actor?.icon;
          return (
            <Tag
              key={webId}
              icon={<Avatar size={16} src={icon} icon={!icon && <UserOutlined />} />}
              style={{ paddingInlineStart: 2 }}
            >
              {' '}
              {actor?.name ?? actor?.preferredUsername ?? getFallbackName(webId)}
            </Tag>
          );
        }
        return (
          <Link key={webId} to={showUrl('profiles', profile.id)}>
            <Tag icon={<ProfileAvatar profile={profile} size={16} />} style={{ paddingInlineStart: 2 }}>
              {' '}
              {getProfileName(profile)}
            </Tag>
          </Link>
        );
      })}
    </Space>
  );
};
