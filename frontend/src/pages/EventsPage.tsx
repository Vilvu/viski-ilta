import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Card,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useEvents, useCreateEvent } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import type { CreateEventInput } from '@/api/events';
import hover from '@/components/hoverCard.module.css';

export default function EventsPage() {
  const { t, i18n } = useTranslation();
  const { data: events, isLoading, error } = useEvents();
  const { isTaster } = useAuth();
  const createEvent = useCreateEvent();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateEventInput>({
    name: '',
    description: '',
    date: '',
    location: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const submitData = {
      ...form,
      location: form.location || undefined,
    };
    await createEvent.mutateAsync(submitData as CreateEventInput);
    setForm({ name: '', description: '', date: '', location: '' });
    setShowForm(false);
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
        {t('events.loadFailed')}
      </Text>
    );

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <Title order={1}>{t('events.title')}</Title>
        {isTaster && (
          <Button
            w={{ base: '100%', sm: 'auto' }}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? t('common.cancel') : `+ ${t('events.addEvent')}`}
          </Button>
        )}
      </Group>

      {showForm && (
        <Paper
          component="form"
          withBorder
          shadow="sm"
          p="lg"
          onSubmit={handleSubmit}
        >
          <Stack gap="md">
            <Title order={2} ff="text">
              {t('events.newEvent')}
            </Title>
            <TextInput
              id="name"
              label={t('events.eventName')}
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder={t('events.placeholders.eventName')}
            />
            <Textarea
              id="description"
              label={t('events.description')}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder={t('events.placeholders.description')}
              rows={3}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                id="date"
                type="date"
                label={t('events.date')}
                required
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
              />
              <TextInput
                id="location"
                label={t('events.location')}
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder={t('events.placeholders.location')}
              />
            </SimpleGrid>
            <Group justify="flex-end">
              <Button type="submit" disabled={createEvent.isPending}>
                {createEvent.isPending
                  ? t('common.creating')
                  : t('events.createEvent')}
              </Button>
            </Group>
          </Stack>
        </Paper>
      )}

      {events?.length === 0 ? (
        <Text ta="center" c="dimmed" py="xl">
          {isTaster ? t('events.emptyMessage') : t('events.emptyTasterMessage')}
        </Text>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
          {events?.map((event) => (
            <Card
              key={event.id}
              component={Link}
              to={`/events/${event.id}`}
              className={hover.card}
              withBorder
              shadow="sm"
              padding="lg"
            >
              <Title order={2} fz="1.25rem" mb="xs">
                {event.name}
              </Title>
              <Text c="dimmed" fz="0.9rem">
                📅{' '}
                {new Date(event.date).toLocaleDateString(
                  i18n.language === 'fi' ? 'fi-FI' : 'en-GB',
                  {
                    dateStyle: 'long',
                  },
                )}
              </Text>
              {event.location && (
                <Text c="dimmed" fz="0.9rem">
                  📍 {event.location}
                </Text>
              )}
              {event.description && (
                <Text c="dimmed" fz="0.9rem" mt="xs">
                  {event.description}
                </Text>
              )}
              <Text c="gold.5" fz="0.9rem" fw={600} mt="sm">
                🥃{' '}
                {t('events.whiskeyCount', {
                  count: event.whiskeyCount,
                  defaultValue:
                    event.whiskeyCount === 1
                      ? `${event.whiskeyCount} ${t('events.whiskeyCount_one')}`
                      : `${event.whiskeyCount} ${t('events.whiskeyCount_other')}`,
                })}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}
