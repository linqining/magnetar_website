import { Helmet, HelmetProvider } from 'react-helmet-async';
import { useI18n } from '../../lib/i18n';

interface PageMetaProps {
  title: string;
  description: string;
  keywords?: string[] | string;
  noindex?: boolean;
}

export const PageMeta: React.FC<PageMetaProps> = (props) => {
  const { t } = useI18n();
  const {
    title,
    description,
    keywords,
    noindex = false,
  } = props;
  const localizedTitle = t(title);
  const localizedDescription = t(description);
  const keywordsContent = Array.isArray(keywords)
    ? keywords.join(', ')
    : keywords;

  return (
    <Helmet defer={false}>
      <title>{localizedTitle}</title>
      <meta name='description' content={localizedDescription} />
      {!!keywords?.length && <meta name='keywords' content={keywordsContent} />}
      <meta
        name='robots'
        content={noindex ? 'noindex, nofollow' : 'index, follow'}
      />
      <meta property='og:title' content={localizedTitle} />
      <meta property='og:description' content={localizedDescription} />
    </Helmet>
  );
};

export const HelmetProviderWrapper: React.FC<React.PropsWithChildren> = (
  props,
) => {
  return <HelmetProvider>{props.children}</HelmetProvider>;
};
