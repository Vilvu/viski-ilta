import { useTranslation } from 'react-i18next';
import { Center, Image } from '@mantine/core';
import { whiskeyImageUrl } from '@/api/whiskeys';

interface WhiskeyPhotoProps {
  whiskey: { id: string; name: string; imageUpdatedAt?: string };
  size?: 'thumb' | 'large';
}

/** Bottle photo in a fixed-size box, with a placeholder when there is none. */
export default function WhiskeyPhoto({
  whiskey,
  size = 'thumb',
}: WhiskeyPhotoProps) {
  const { t } = useTranslation();
  const url = whiskeyImageUrl(whiskey);
  const large = size === 'large';
  const frame = {
    w: large ? { base: 120, xs: 150 } : 48,
    h: large ? { base: 160, xs: 200 } : 64,
    flex: 'none',
    bg: 'whisky.0',
    bd: '1px solid gray.3',
  };

  if (!url) {
    return (
      <Center
        {...frame}
        fz={large ? '3rem' : '1.5rem'}
        opacity={0.6}
        style={{ borderRadius: 'var(--mantine-radius-md)' }}
        role="img"
        aria-label={t('whiskeyForm.noPhoto')}
      >
        🥃
      </Center>
    );
  }

  return (
    <Image
      {...frame}
      radius="md"
      fit="contain"
      src={url}
      alt={t('whiskeyForm.photoAlt', { name: whiskey.name })}
      loading="lazy"
    />
  );
}
