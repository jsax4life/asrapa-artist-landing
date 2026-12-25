import React from 'react';
import Hero from '@/components/Hero';
import EpisodeGrid from '@/components/academy/EpisodeGrid';
import ArticleGrid from '@/components/ArticleGrid';

const ArtistGuide = () => {
  return (
    <div className="flex flex-col items-stretch">
      <Hero />
      <EpisodeGrid />
      <ArticleGrid />
    </div>
  );
};

export default ArtistGuide;
