import { useTranslation } from 'react-i18next';
import { Box, Group, Paper, Stack, Text, Title } from '@mantine/core';
import type { Rating } from '@/types';

/** "All ratings" panel: every taster's score, notes and date. */
export default function RatingsList({ ratings }: { ratings?: Rating[] }) {
  const { t, i18n } = useTranslation();

  return (
    <Paper withBorder shadow="sm" p="lg">
      <Title order={2} mb="md">
        {t('whiskeyDetail.allRatings')} ({ratings?.length ?? 0})
      </Title>
      {ratings?.length === 0 ? (
        <Text ta="center" c="dimmed" py="md">
          {t('whiskeyDetail.noRatingsYet')}
        </Text>
      ) : (
        <Stack gap="sm">
          {ratings?.map((rating) => (
            <Paper key={rating.id} bg="whisky.0" shadow="none" p="sm">
              <Group align="flex-start" wrap="nowrap">
                <Text
                  fz="1.5rem"
                  fw={700}
                  c="whisky.6"
                  miw="2.5rem"
                  ta="center"
                >
                  {rating.score}
                </Text>
                <Box flex={1}>
                  <Text fw={600} fz="0.95rem">
                    {rating.userName}
                  </Text>
                  {rating.notes && (
                    <Text c="dimmed" fz="0.9rem" fs="italic">
                      {rating.notes}
                    </Text>
                  )}
                  <Text c="dimmed" fz="0.8rem">
                    {new Date(rating.createdAt).toLocaleDateString(
                      i18n.language === 'fi' ? 'fi-FI' : 'en-GB',
                    )}
                  </Text>
                </Box>
              </Group>
            </Paper>
          ))}
        </Stack>
      )}
    </Paper>
  );
}
