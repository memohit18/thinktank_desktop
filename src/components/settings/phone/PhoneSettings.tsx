'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronRight,
  ImageIcon,
  LayoutGrid,
  LogOut,
  type LucideIcon,
  Mail,
  Palette,
} from 'lucide-react';
import UserAvatar from '@/components/layout/UserAvatar';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  Card,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  PhoneLink,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  Tag,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneImages from '@/components/settings/phone/PhoneImages';
import PhoneShortcuts from '@/components/settings/phone/PhoneShortcuts';
import PhoneTheme from '@/components/settings/phone/PhoneTheme';
import PhoneYourProfile from '@/components/settings/phone/PhoneYourProfile';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useHomeShortcuts } from '@/hooks/useHomeShortcuts';
import { useProfileImages } from '@/hooks/useProfileImages';
import { useSignOut } from '@/hooks/useSignOut';
import {
  getPageBeforeSettings,
  getPhoneSettingsSection,
} from '@/lib/navigation/settingsPages';
import { useGetGmailStatusQuery } from '@/lib/services/jobAgentApi';
import { COLOR_THEME_OPTIONS } from '@/lib/settings/colorTheme';
import { useSettings } from '@/providers/SettingsProvider';

/** Settings on phones: a list, with one screen for each section. */
export default function PhoneSettings() {
  switch (getPhoneSettingsSection(usePathname())) {
    case 'profile':
      return <PhoneYourProfile />;
    case 'theme':
      return <PhoneTheme />;
    case 'shortcuts':
      return <PhoneShortcuts />;
    case 'images':
      return <PhoneImages />;
    default:
      return <SettingsHome />;
  }
}

function SettingsHome() {
  const router = useRouter();
  const signOut = useSignOut();
  const user = useCurrentUser();
  const { settings, isModuleEnabled } = useSettings();
  const { onHome } = useHomeShortcuts();
  const { meta } = useProfileImages({ page: 1, limit: 50 });
  const theme = COLOR_THEME_OPTIONS.find(
    (option) => option.id === settings.colorTheme,
  );

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          title="Settings"
          backLabel="Back"
          onBack={() => router.push(getPageBeforeSettings())}
        />
      }
    >
      <Card className="flex items-center gap-4">
        <UserAvatar
          name={user.name}
          email={user.email}
          avatar={user.avatar}
          size={64}
        />
        <div className="min-w-0 flex-1">
          <p className={`truncate ${TITLE_CLASS}`}>{user.name}</p>
          <p className={`truncate text-muted-foreground ${SMALL_CLASS}`}>
            {user.email}
          </p>
        </div>
        <PhoneLink href="/settings/profile" tone="soft" size="sm">
          Edit
        </PhoneLink>
      </Card>

      <section className="flex flex-col gap-3">
        <SectionTitle title="App" />
        <ul className={LIST_CLASS}>
          <SettingsRow
            href="/settings/theme"
            icon={Palette}
            title="Theme"
            hint={theme?.label}
          />
          <SettingsRow
            href="/settings/shortcuts"
            icon={LayoutGrid}
            title="Home shortcuts"
            hint={`${onHome.length} shown on Home`}
          />
          <SettingsRow
            href="/settings/images"
            icon={ImageIcon}
            title="Profile images"
            hint={
              meta
                ? `${meta.total} ${meta.total === 1 ? 'upload' : 'uploads'}`
                : 'Your uploads'
            }
          />
        </ul>
      </section>

      {isModuleEnabled('career') ? <ConnectedGmail /> : null}

      <PhoneButton tone="danger" icon={LogOut} onClick={signOut}>
        Sign out
      </PhoneButton>
    </PhoneFullScreen>
  );
}

function SettingsRow({
  href,
  icon,
  title,
  hint,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  hint?: string;
}) {
  return (
    <li>
      <Link href={href} className={ROW_CLASS}>
        <IconTile icon={icon} />
        <RowText title={title} hint={hint} />
        <ChevronRight
          className="size-[18px] shrink-0 text-muted-foreground"
          aria-hidden
        />
      </Link>
    </li>
  );
}

/** Outreach is where Gmail is connected, so the row leads there. */
function ConnectedGmail() {
  const { data: gmail } = useGetGmailStatusQuery();
  if (!gmail) return null;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="Connected" />
      <Card className="py-0!">
        <Link href="/career/outreach" className={ROW_CLASS}>
          <IconTile icon={Mail} tone="sky" />
          <RowText title="Gmail" hint="Used for outreach and job alerts" />
          <Tag tone={gmail.connected ? 'good' : 'soft'}>
            {gmail.connected ? 'Connected' : 'Not connected'}
          </Tag>
        </Link>
      </Card>
    </section>
  );
}
