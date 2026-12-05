import { useTranslation } from 'react-i18next';
import { Button, Group } from '@mantine/core';

// White-on-brown toggles: only ever rendered on the header's brown surfaces.
export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <Group gap={4}>
      {['fi', 'en'].map((lng) => (
        <Button
          key={lng}
          size="compact-sm"
          radius="sm"
          fz="xs"
          variant="outline"
          color="white"
          bg={i18n.language === lng ? 'rgba(255, 255, 255, 0.2)' : undefined}
          aria-pressed={i18n.language === lng}
          title={t('nav.language')}
          onClick={() => i18n.changeLanguage(lng)}
        >
          {lng.toUpperCase()}
        </Button>
      ))}
    </Group>
  );
}
