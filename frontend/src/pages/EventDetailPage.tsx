import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Anchor,
  Box,
  Breadcrumbs,
  Button,
  Card,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useEvent } from '@/hooks/useEvents';
import {
  useWhiskeys,
  useAddWhiskeyToEvent,
  useUploadWhiskeyImage,
} from '@/hooks/useWhiskeys';
import { useUpdateEvent, useDeleteEvent } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import type { CreateCatalogWhiskeyInput } from '@/api/whiskeys';
import type { UpdateEventInput } from '@/api/events';
import type { RecognizedWhiskey } from '@/types';
import { mergeRecognized } from '@/lib/recognize';
import WhiskeyImageField from '@/components/WhiskeyImageField';
import WhiskeyPhoto from '@/components/WhiskeyPhoto';
import WhiskeyFields from '@/components/WhiskeyFields';
import RatingBadge from '@/components/RatingBadge';
import { confirmAction } from '@/lib/confirm';
import hover from '@/components/hoverCard.module.css';

export default function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { data: event, isLoading: eventLoading } = useEvent(eventId!);
  const { data: whiskeys, isLoading: whiskeysLoading } = useWhiskeys(eventId!);
  const { isAdmin, isTaster, user } = useAuth();
  const addWhiskey = useAddWhiskeyToEvent();
  const uploadImage = useUploadWhiskeyImage();
  const [pendingImage, setPendingImage] = useState<Blob | null>(null);
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateCatalogWhiskeyInput>({
    name: '',
    distillery: '',
    region: '',
    age: undefined,
    abv: undefined,
    description: '',
  });
  const [showEventEditForm, setShowEventEditForm] = useState(false);
  const [eventEditForm, setEventEditForm] = useState<UpdateEventInput>({
    name: '',
    description: '',
    date: '',
    location: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const submitData = {
      ...form,
      distillery: form.distillery || undefined,
      region: form.region || undefined,
    };
    const created = await addWhiskey.mutateAsync({
      eventId: eventId!,
      input: submitData,
    });
    if (pendingImage) {
      try {
        await uploadImage.mutateAsync({
          whiskeyId: created.id,
          image: pendingImage,
        });
      } catch {
        notifications.show({
          color: 'red',
          message: t('whiskeyForm.uploadFailed'),
        });
      }
    }
    setPendingImage(null);
    setForm({
      name: '',
      distillery: '',
      region: '',
      age: undefined,
      abv: undefined,
      description: '',
    });
    setShowForm(false);
  };

  const handleRecognized = (result: RecognizedWhiskey): number => {
    const merged = mergeRecognized(form, result);
    setForm(merged.form);
    return merged.filled;
  };

  const canEditEvent = (): boolean => {
    if (!event) return false;
    if (isAdmin) return true;
    if (isTaster && user && event.createdByUserId === user.id) return true;
    return false;
  };

  const canDeleteEvent = (): boolean => {
    if (!event) return false;
    if (isAdmin) return true;
    if (isTaster && user && event.createdByUserId === user.id) return true;
    return false;
  };

  const handleDeleteEvent = () => {
    if (!eventId || !event) return;
    confirmAction(
      t('eventDetail.confirmDelete', { name: event.name }),
      async () => {
        await deleteEvent.mutateAsync(eventId);
        navigate('/');
      },
    );
  };

  const handleEventEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId) return;
    const submitData = {
      ...eventEditForm,
      location: eventEditForm.location || undefined,
    };
    await updateEvent.mutateAsync({
      id: eventId,
      input: submitData as UpdateEventInput,
    });
    setShowEventEditForm(false);
  };

  const startEditEvent = () => {
    if (!event) return;
    setEventEditForm({
      name: event.name,
      description: event.description,
      date: event.date,
      location: event.location || '',
    });
    setShowEventEditForm(true);
  };

  if (eventLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );
  if (!event)
    return (
      <Text ta="center" c="red" py="xl">
        {t('eventDetail.notFound')}
      </Text>
    );

  return (
    <Stack gap="lg">
      <Breadcrumbs separator="/" fz="0.9rem">
        <Anchor component={Link} to="/" fz="0.9rem">
          {t('eventDetail.breadcrumb')}
        </Anchor>
        <Text c="dimmed" fz="0.9rem">
          {event.name}
        </Text>
      </Breadcrumbs>

      <Group justify="space-between" align="flex-start">
        <Box>
          <Title order={1}>{event.name}</Title>
          <Text c="dimmed" mt="xs">
            📅{' '}
            {new Date(event.date).toLocaleDateString(
              i18n.language === 'fi' ? 'fi-FI' : 'en-GB',
              {
                dateStyle: 'long',
              },
            )}
            {event.location && ` · 📍 ${event.location}`}
          </Text>
          {event.description && (
            <Text c="dimmed" mt="xs">
              {event.description}
            </Text>
          )}
        </Box>
        <Group gap="xs" w={{ base: '100%', sm: 'auto' }}>
          {showEventEditForm && canDeleteEvent() && (
            <Button
              flex={{ base: 1, sm: 'none' }}
              variant="outline"
              color="red"
              onClick={handleDeleteEvent}
              disabled={deleteEvent.isPending}
            >
              {deleteEvent.isPending
                ? t('common.deleting')
                : t('eventDetail.deleteEvent')}
            </Button>
          )}
          {!showEventEditForm && canEditEvent() && (
            <Button
              flex={{ base: 1, sm: 'none' }}
              variant="outline"
              onClick={startEditEvent}
            >
              {t('eventDetail.editEvent')}
            </Button>
          )}
          {isTaster && (
            <Button
              flex={{ base: 1, sm: 'none' }}
              onClick={() => {
                setShowForm(!showForm);
                setPendingImage(null);
              }}
            >
              {showForm ? t('common.cancel') : t('eventDetail.addWhiskey')}
            </Button>
          )}
        </Group>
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
              {t('eventDetail.addWhiskey')}
            </Title>
            <WhiskeyImageField
              pendingImage={pendingImage}
              onPendingImageChange={setPendingImage}
              onRecognized={handleRecognized}
            />
            <WhiskeyFields
              form={form}
              onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
            />
            <Group justify="flex-end">
              <Button
                type="submit"
                disabled={addWhiskey.isPending || uploadImage.isPending}
              >
                {addWhiskey.isPending || uploadImage.isPending
                  ? t('common.adding')
                  : t('eventDetail.addWhiskey')}
              </Button>
            </Group>
          </Stack>
        </Paper>
      )}

      {showEventEditForm && (
        <Paper
          component="form"
          withBorder
          shadow="sm"
          p="lg"
          onSubmit={handleEventEditSubmit}
        >
          <Stack gap="md">
            <Title order={2} ff="text">
              {t('eventDetail.editEvent')}
            </Title>
            <TextInput
              id="edit-name"
              label={t('eventDetail.formLabels.eventName')}
              required
              value={eventEditForm.name}
              onChange={(e) =>
                setEventEditForm((f) => ({ ...f, name: e.target.value }))
              }
              placeholder={t('eventDetail.placeholders.eventName')}
            />
            <Textarea
              id="edit-description"
              label={t('eventDetail.formLabels.description')}
              value={eventEditForm.description}
              onChange={(e) =>
                setEventEditForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder={t('eventDetail.placeholders.eventDescription')}
              rows={3}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                id="edit-date"
                type="date"
                label={t('eventDetail.formLabels.date')}
                required
                value={eventEditForm.date}
                onChange={(e) =>
                  setEventEditForm((f) => ({ ...f, date: e.target.value }))
                }
              />
              <TextInput
                id="edit-location"
                label={t('eventDetail.formLabels.location')}
                value={eventEditForm.location}
                onChange={(e) =>
                  setEventEditForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder={t('eventDetail.placeholders.location')}
              />
            </SimpleGrid>
            <Group justify="flex-end">
              <Button
                variant="default"
                onClick={() => setShowEventEditForm(false)}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={updateEvent.isPending}>
                {updateEvent.isPending
                  ? t('common.saving')
                  : t('eventDetail.submitEvent')}
              </Button>
            </Group>
          </Stack>
        </Paper>
      )}

      <Box>
        <Title order={2} fz="1.25rem" mb="xs">
          {t('eventDetail.whiskeyCount', { count: whiskeys?.length ?? 0 })}
        </Title>
        <Divider size="sm" />
      </Box>

      {whiskeysLoading ? (
        <Text ta="center" c="dimmed" py="xl">
          {t('common.loading')}
        </Text>
      ) : whiskeys?.length === 0 ? (
        <Text ta="center" c="dimmed" py="xl">
          {t('eventDetail.emptyMessage')}
        </Text>
      ) : (
        <Stack gap="sm">
          {whiskeys?.map((whiskey) => {
            const row = (
              <Group justify="space-between" wrap="nowrap">
                <Group wrap="nowrap" gap="sm" miw={0}>
                  <WhiskeyPhoto whiskey={whiskey} />
                  <Box miw={0}>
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
                  </Box>
                </Group>
                <Group gap="xs" wrap="nowrap">
                  {whiskey.userRating !== undefined && (
                    <RatingBadge
                      label={t('eventDetail.ratingLabels.you')}
                      value={whiskey.userRating}
                      highlight
                    />
                  )}
                  <RatingBadge
                    label={t('eventDetail.ratingLabels.avg')}
                    value={
                      whiskey.ratingCount > 0
                        ? whiskey.averageRating.toFixed(1)
                        : '—'
                    }
                  />
                </Group>
              </Group>
            );
            // Only tasters can open a whiskey to rate it.
            return isTaster ? (
              <Card
                key={whiskey.id}
                component={Link}
                to={`/events/${eventId}/whiskeys/${whiskey.id}`}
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
      )}
    </Stack>
  );
}
