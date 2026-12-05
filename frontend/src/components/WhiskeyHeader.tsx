import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Group, Paper, Text, Title } from '@mantine/core';
import WhiskeyPhoto from './WhiskeyPhoto';

interface WhiskeyHeaderProps {
  whiskey: {
    id: string;
    name: string;
    distillery?: string;
    region?: string;
    age?: number;
    abv?: number;
    description?: string;
    imageUpdatedAt?: string;
  };
  averageRating: number;
  ratingCount: number;
  /** Edit / delete buttons, when the viewer may use them. */
  actions?: ReactNode;
}

/** Photo, name, details and overall score at the top of a whiskey page. */
export default function WhiskeyHeader({
  whiskey,
  averageRating,
  ratingCount,
  actions,
}: WhiskeyHeaderProps) {
  const { t } = useTranslation();

  return (
    <Group align="flex-start" gap="lg">
      <WhiskeyPhoto whiskey={whiskey} size="large" />
      <Box flex={1} miw={200}>
        <Title order={1}>{whiskey.name}</Title>
        <Text c="dimmed" mt="xs">
          {[
            whiskey.distillery,
            whiskey.region,
            whiskey.age ? `${whiskey.age} ${t('whiskeyDetail.years')}` : null,
            whiskey.abv ? `${whiskey.abv}${t('whiskeyDetail.abv')}` : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
        {whiskey.description && (
          <Text c="dimmed" mt="xs">
            {whiskey.description}
          </Text>
        )}
      </Box>
      {actions}
      <Paper bg="whisky.6" c="white" ta="center" px="lg" py="sm" flex="none">
        <Text fz={{ base: '1.75rem', xs: '2.5rem' }} fw={700} lh={1.2}>
          {ratingCount > 0 ? averageRating.toFixed(1) : '—'}
        </Text>
        <Text fz="0.85rem" opacity={0.9}>
          {ratingCount > 0
            ? t('whiskeyDetail.ratingCount', { count: ratingCount })
            : t('whiskeyDetail.noRatings')}
        </Text>
      </Paper>
    </Group>
  );
}
