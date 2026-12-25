import React from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ArticleCard from './ArticleCard';
import { container, sectionTitle } from '@/components/site/styles';
import artistProfile from '@/assets/images/artist-profile.jpg';
import artistHome from '@/assets/images/artist-home.png';
import heroImage from '@/assets/images/hero.jpg';
import musicImage from '@/assets/images/music.png';

const ARTICLES = [
  { key: 'article1', image: artistProfile },
  { key: 'article2', image: artistHome },
  { key: 'article3', image: heroImage },
  { key: 'article4', image: musicImage },
];

/** Les 4 articles de fond. Une ancre #article-N ouvre directement l'article. */
const ArticleGrid = () => {
  const { t } = useTranslation();
  const { hash } = useLocation();

  return (
    <section className={container}>
      <h2 className={sectionTitle}>{t('academy.articlesTitle')}</h2>
      <div className="grid gap-4 pb-16 pt-8 min-[700px]:grid-cols-2 min-[700px]:gap-5 min-[1100px]:grid-cols-4">
        {ARTICLES.map((article, index) => {
          const id = `article-${index + 1}`;
          return (
            <ArticleCard
              key={article.key}
              id={id}
              image={article.image}
              title={t(`articleGuidePage.${article.key}.title`)}
              description={t(`articleGuidePage.${article.key}.description`)}
              body={t(`articleGuidePage.${article.key}.body`, { returnObjects: true }) as string[]}
              defaultOpen={hash === `#${id}`}
            />
          );
        })}
      </div>
    </section>
  );
};

export default ArticleGrid;
