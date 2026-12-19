import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { AppSidebar } from "@/components/dashboard-components/AppSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/dashboard-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard-components/StatsCard";
import { Music, TrendingUp, Headphones, Award } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  artistDisplayName,
  fetchLandingSpotlight,
  formatCount,
  trackCoverUrl,
} from '@/lib/landing-spotlight';

const Trends = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en' : 'fr';

  // Données réelles uniquement : GET /settings/landing-spotlight (repli /settings/trending-now)
  const { data: spotlight, isLoading, isError } = useQuery({
    queryKey: ['landing-spotlight'],
    queryFn: fetchLandingSpotlight,
    staleTime: 5 * 60 * 1000,
  });

  const track = spotlight?.currentTrack;
  const featuredArtist = spotlight?.featuredArtist;
  const genreCollection = spotlight?.relatedCollections.find(
    (c) => c.type === 'genre' && c.id === track?.genre?.id
  );
  const placeholder = isLoading ? '…' : '—';

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex-1 flex flex-col">
          <header className="h-16 flex items-center border-b border-border bg-card px-6">
            <SidebarTrigger className="mr-4" />
            <h2 className="text-lg font-semibold text-foreground">{t('trendsPage.header.title')}</h2>
          </header>

          <main className="flex-1 overflow-auto">
            <div className="min-h-screen p-3 sm:p-6 space-y-4 sm:space-y-6 bg-background">

              {isError && (
                <p className="text-sm text-muted-foreground">{t('trendsPage.error')}</p>
              )}

              {/* Trend Overview Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                  title={t('trendsPage.stats.topTrackTitle')}
                  value={track?.title ?? placeholder}
                  change={track ? [track.genre?.name, artistDisplayName(track.artist)].filter(Boolean).join(' - ') : undefined}
                  icon={Music}
                  trend="neutral"
                />
                <StatsCard
                  title={t('trendsPage.stats.topTrackStreamsTitle')}
                  value={track ? formatCount(track.streams ?? 0, locale) : placeholder}
                  change={track ? t('trendsPage.stats.topTrackStreamsChange', { title: track.title }) : undefined}
                  icon={Headphones}
                  trend="neutral"
                />
                <StatsCard
                  title={t('trendsPage.stats.trendingGenreTitle')}
                  value={track?.genre?.name ?? placeholder}
                  change={genreCollection ? t('trendsPage.stats.trendingGenreChange', { count: genreCollection.trackCount }) : undefined}
                  icon={TrendingUp}
                  trend="neutral"
                />
                <StatsCard
                  title={t('trendsPage.stats.featuredArtistTitle')}
                  value={featuredArtist ? artistDisplayName(featuredArtist) : placeholder}
                  change={featuredArtist ? t('trendsPage.stats.featuredArtistChange', { count: featuredArtist.totalFans ?? 0 }) : undefined}
                  icon={Award}
                  trend="neutral"
                />
              </div>

              {/* Trending Tracks/Collections Section */}
              <Card className="bg-card border-border shadow-card animate-fade-in">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-foreground">{t('trendsPage.trendingNow.title')}</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {t('trendsPage.trendingNow.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!track ? (
                    <p className="text-sm text-muted-foreground">
                      {isLoading ? t('trendsPage.loading') : t('trendsPage.trendingNow.empty')}
                    </p>
                  ) : (
                    <ScrollArea className="h-[300px]">
                      <div className="grid gap-4">
                        <div className="flex items-center space-x-4 p-3 hover:bg-accent/50 rounded-md transition-colors">
                          <Avatar className="h-16 w-16 rounded-md">
                            <AvatarImage src={trackCoverUrl(track)} alt={track.title} className="object-cover" />
                            <AvatarFallback>{track.title.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{track.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {[artistDisplayName(track.artist), track.genre?.name].filter(Boolean).join(' - ')}
                            </p>
                          </div>
                        </div>
                        {spotlight?.relatedCollections.map((collection) => (
                          <div key={`${collection.type}-${collection.id}`} className="flex items-center space-x-4 p-3 hover:bg-accent/50 rounded-md transition-colors">
                            <Avatar className="h-16 w-16 rounded-md">
                              <AvatarImage src={collection.coverPhotoUrl} alt={collection.title} className="object-cover" />
                              <AvatarFallback>{collection.title.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <p className="font-medium text-foreground">{collection.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {t(collection.type === 'album' ? 'trendsPage.trendingNow.albumLabel' : 'trendsPage.trendingNow.genreLabel', { count: collection.trackCount })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>

            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Trends;
