import { useTranslation } from 'react-i18next';
import { Empty, Panel, TrackRow } from '@/components/dashboard-components/ListenStatsParts';
import type { UploadedSong } from '@/lib/api';

export function RecentReleases({ songs }: { songs?: UploadedSong[] }) {
  const { t, i18n } = useTranslation();
  return (
    <Panel title={t('dashboardHome.recentReleases.title')}>
      {songs?.length ? (
        <ul className="flex flex-col gap-3.5">
          {songs.map((song) => (
            <TrackRow
              key={song._id}
              title={song.title}
              cover={song.coverPhotoUrl}
              detail={`${new Date(song.releaseDate || song.createdAt).toLocaleDateString(i18n.language)} · ${t('artistStats.songListens', { count: song.streams || 0 })}`}
            />
          ))}
        </ul>
      ) : (
        <Empty>{t('dashboardHome.recentReleases.empty')}</Empty>
      )}
    </Panel>
  );
}
