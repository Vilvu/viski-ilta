import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Box, Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import { useAllWhiskeys } from '@/hooks/useWhiskeys';
import { useAuth } from '@/hooks/useAuth';
import WhiskeyPhoto from '@/components/WhiskeyPhoto';
import RatingBadge from '@/components/RatingBadge';
import hover from '@/components/hoverCard.module.css';

const PAGE_SIZE = 50;

export default function RankingPage() {
  const { t } = useTranslation();
  const { isTaster } = useAuth();
  const [pageIndex, setPageIndex] = useState(0);
  const {
    data: whiskeys,
    isLoading,
    error,
  } = useAllWhiskeys({
    top: PAGE_SIZE,
    skip: pageIndex * PAGE_SIZE,
  });

  const handlePrevPage = () => {
    if (pageIndex > 0) {
      setPageIndex(pageIndex - 1);
    }
  };

  const handleNextPage = () => {
    setPageIndex(pageIndex + 1);
  };

  if (isLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );
  if (error)
    return (
      <Text ta="center" c="red" py="xl">
        {t('ranking.loadFailed')}
      </Text>
    );

  return (
    <Box maw={800} mx="auto" py="lg">
      <Title order={1} ta="center" mb="xs">
        {t('ranking.title')}
      </Title>
      <Text ta="center" c="dimmed" mb="xl">
        {t('ranking.subtitle')}
      </Text>

      {whiskeys?.length === 0 ? (
        <Text ta="center" c="dimmed" py="xl">
          {t('ranking.emptyMessage')}
        </Text>
      ) : (
        <>
          <Stack gap="md">
            {whiskeys?.map((whiskey, index) => {
              const row = (
                <Group wrap="nowrap" gap="sm">
                  <Text
                    fz="1.5rem"
                    fw={700}
                    c="whisky.6"
                    miw="2rem"
                    ta="center"
                  >
                    {pageIndex * PAGE_SIZE + index + 1}
                  </Text>
                  <WhiskeyPhoto whiskey={whiskey} />
                  <Box flex={1} miw={0} style={{ overflowWrap: 'anywhere' }}>
                    <Title order={3} ff="text" fz="1.1rem">
                      {whiskey.name}
                    </Title>
                    <Text c="dimmed" fz="0.85rem">
                      {[
                        whiskey.distillery,
                        whiskey.region,
                        whiskey.age ? `${whiskey.age}yr` : null,
                        whiskey.abv ? `${whiskey.abv}%` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                    {/* Under the details rather than the score, so the score
                        column stays narrow on phones. */}
                    <Text c="dimmed" fz="0.8rem">
                      {t('ranking.ratingCount', {
                        count: whiskey.globalRatingCount,
                      })}
                    </Text>
                  </Box>
                  <RatingBadge
                    label={t('ranking.avgBadge')}
                    value={
                      whiskey.globalRatingCount > 0
                        ? whiskey.globalAverageRating.toFixed(1)
                        : '—'
                    }
                  />
                </Group>
              );

              // Only tasters can open a whiskey's detail page.
              return isTaster ? (
                <Card
                  key={whiskey.id}
                  component={Link}
                  to={`/whiskeys/${whiskey.id}`}
                  className={hover.card}
                  withBorder
                  shadow="sm"
                >
                  {row}
                </Card>
              ) : (
                <Card key={whiskey.id} withBorder shadow="sm">
                  {row}
                </Card>
              );
            })}
          </Stack>

          <Group justify="center" mt="xl">
            <Button onClick={handlePrevPage} disabled={pageIndex === 0}>
              {t('common.previous')}
            </Button>
            <Text fw={600}>
              {t('ranking.pageInfo', { page: pageIndex + 1 })}
            </Text>
            <Button
              onClick={handleNextPage}
              disabled={!whiskeys || whiskeys.length < PAGE_SIZE}
            >
              {t('common.next')}
            </Button>
          </Group>
        </>
      )}
    </Box>
  );
}
