import type { ReactNode } from 'react';
import { useTranslate } from '@refinedev/core';
import { Space, Tag } from 'antd';
import {
  CommentOutlined,
  DiscordFilled,
  EditOutlined,
  FacebookFilled,
  GithubFilled,
  GitlabFilled,
  InstagramFilled,
  LinkedinFilled,
  LinkOutlined,
  MessageOutlined,
  SendOutlined,
  SlackOutlined,
  VideoCameraOutlined,
  WhatsAppOutlined,
  XOutlined,
  YoutubeFilled
} from '@ant-design/icons';

type Channel = { label?: string; labelKey?: string; icon: ReactNode; color?: string };

const VIDEO_CALL: Channel = { labelKey: 'app.circles.videoCall', icon: <VideoCameraOutlined /> };

const BY_DOMAIN: Record<string, Channel> = {
  'facebook.com': { label: 'Facebook', icon: <FacebookFilled />, color: '#4267B2' },
  'linkedin.com': { label: 'LinkedIn', icon: <LinkedinFilled />, color: '#0072b1' },
  'youtube.com': { label: 'YouTube', icon: <YoutubeFilled />, color: '#ff0000' },
  'instagram.com': { label: 'Instagram', icon: <InstagramFilled />, color: '#c13584' },
  'x.com': { label: 'X', icon: <XOutlined />, color: '#000000' },
  'twitter.com': { label: 'X', icon: <XOutlined />, color: '#000000' },
  'github.com': { label: 'GitHub', icon: <GithubFilled />, color: '#24292f' },
  'gitlab.com': { label: 'GitLab', icon: <GitlabFilled />, color: '#fc6d26' },
  'discord.com': { label: 'Discord', icon: <DiscordFilled />, color: '#5865f2' },
  'discord.gg': { label: 'Discord', icon: <DiscordFilled />, color: '#5865f2' },
  'slack.com': { label: 'Slack', icon: <SlackOutlined />, color: '#4a154b' },
  't.me': { label: 'Telegram', icon: <SendOutlined />, color: '#229ed9' },
  'chat.whatsapp.com': { label: 'WhatsApp', icon: <WhatsAppOutlined />, color: '#25d366' },
  'signal.group': { label: 'Signal', icon: <MessageOutlined />, color: '#3a76f0' },
  'matrix.to': { label: 'Matrix', icon: <MessageOutlined /> },
  'meet.jit.si': VIDEO_CALL
};

// Self-hosted tools are recognized by the first part of their domain (forum.example.org...)
const BY_SUBDOMAIN: Record<string, Channel> = {
  forum: { label: 'Forum', icon: <CommentOutlined /> },
  forums: { label: 'Forum', icon: <CommentOutlined /> },
  chat: { label: 'Chat', icon: <MessageOutlined /> },
  mattermost: { label: 'Chat', icon: <MessageOutlined /> },
  element: { label: 'Matrix', icon: <MessageOutlined /> },
  visio: VIDEO_CALL,
  jitsi: VIDEO_CALL,
  meet: VIDEO_CALL,
  peertube: { label: 'PeerTube', icon: <VideoCameraOutlined /> },
  pad: { label: 'Pad', icon: <EditOutlined /> }
};

const getChannel = (url: string): Channel => {
  let hostname: string;
  try {
    hostname = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return { label: url, icon: <LinkOutlined /> };
  }
  return BY_DOMAIN[hostname] ?? BY_SUBDOMAIN[hostname.split('.')[0]] ?? { label: hostname, icon: <LinkOutlined /> };
};

const Channels = ({ urls }: { urls: string[] }) => {
  const translate = useTranslate();
  return (
    <Space size={[0, 8]} wrap>
      {urls.map(url => {
        const { label, labelKey, icon, color } = getChannel(url);
        return (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer" title={url}>
            <Tag icon={icon} color={color} style={{ cursor: 'pointer' }}>
              {labelKey ? translate(labelKey) : label}
            </Tag>
          </a>
        );
      })}
    </Space>
  );
};

export default Channels;
