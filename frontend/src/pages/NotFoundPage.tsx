import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Stack, Text, Title } from '@mantine/core';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <Stack align="center" justify="center" ta="center" mih="50vh" gap="xs">
      <Text fz="4rem" lh={1.2}>
        🥃
      </Text>
      <Title order={1}>{t('notFound.heading')}</Title>
      <Text c="dimmed" mb="md">
        {t('notFound.evaporated')}
      </Text>
      <Button component={Link} to="/">
        {t('notFound.backToEvents')}
      </Button>
    </Stack>
  );
}
