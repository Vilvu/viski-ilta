import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Anchor,
  Breadcrumbs,
  Button,
  Group,
  Input,
  Paper,
  Slider,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  useWhiskey,
  useUpdateWhiskey,
  useRemoveWhiskeyFromEvent,
  useUploadWhiskeyImage,
} from '@/hooks/useWhiskeys';
import { useEvent } from '@/hooks/useEvents';
import {
  useRatings,
  useUpsertRating,
  useDeleteRating,
} from '@/hooks/useRatings';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import type { UpdateCatalogWhiskeyInput } from '@/api/whiskeys';
import type { RecognizedWhiskey } from '@/types';
import { mergeRecognized } from '@/lib/recognize';
import WhiskeyImageField from '@/components/WhiskeyImageField';
import WhiskeyFields from '@/components/WhiskeyFields';
import WhiskeyHeader from '@/components/WhiskeyHeader';
import RatingsList from '@/components/RatingsList';
import { confirmAction } from '@/lib/confirm';

export default function WhiskeyDetailPage() {
  const { eventId, whiskeyId } = useParams<{
    eventId: string;
    whiskeyId: string;
  }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: whiskey, isLoading } = useWhiskey(eventId!, whiskeyId!);
  const { data: event } = useEvent(eventId!);
  const { data: ratings } = useRatings(eventId!, whiskeyId!);
  const { isAuthenticated, isTaster, user, isAdmin } = useAuth();
  const upsertRating = useUpsertRating();
  const deleteRating = useDeleteRating();
  const updateWhiskey = useUpdateWhiskey();
  const uploadImage = useUploadWhiskeyImage();
  const [pendingImage, setPendingImage] = useState<Blob | null>(null);
  const removeWhiskey = useRemoveWhiskeyFromEvent();
  const [score, setScore] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState<UpdateCatalogWhiskeyInput>({
    name: '',
    distillery: '',
    region: '',
    age: undefined,
    abv: undefined,
    description: '',
  });

  const wholeScore = score === null ? null : Math.floor(score);
  const myRating = ratings?.find((r) => r.userId === user?.id);

  const canEditWhiskey = (): boolean => {
    if (!whiskey) return false;
    if (isAdmin) return true;
    if (isTaster && user && whiskey.createdByUserId === user.id) return true;
    return false;
  };

  const canDeleteWhiskey = (): boolean => canEditWhiskey();

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (score === null) return;
    await upsertRating.mutateAsync({
      eventId: eventId!,
      whiskeyId: whiskeyId!,
      input: {
        score,
        notes,
      },
    });
    setEditMode(false);
  };

  const handleDeleteRating = () =>
    confirmAction(t('whiskeyDetail.confirmRemoveRating'), async () => {
      await deleteRating.mutateAsync({
        eventId: eventId!,
        whiskeyId: whiskeyId!,
      });
    });

  const startEditWhiskey = () => {
    if (!whiskey) return;
    setEditForm({
      name: whiskey.name,
      distillery: whiskey.distillery || '',
      region: whiskey.region || '',
      age: whiskey.age,
      abv: whiskey.abv,
      description: whiskey.description,
    });
    setPendingImage(null);
    setShowEditForm(true);
  };

  const handleRecognized = (result: RecognizedWhiskey): number => {
    const merged = mergeRecognized(editForm, result);
    setEditForm(merged.form);
    return merged.filled;
  };

  const handleWhiskeyEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whiskeyId) return;
    await updateWhiskey.mutateAsync({
      whiskeyId,
      input: {
        name: editForm.name,
        distillery: editForm.distillery || undefined,
        region: editForm.region || undefined,
        age: editForm.age,
        abv: editForm.abv,
        description: editForm.description,
      },
    });
    if (pendingImage) {
      try {
        await uploadImage.mutateAsync({ whiskeyId, image: pendingImage });
      } catch {
        notifications.show({
          color: 'red',
          message: t('whiskeyForm.uploadFailed'),
        });
      }
    }
    setPendingImage(null);
    setShowEditForm(false);
    setEditForm({
      name: '',
      distillery: '',
      region: '',
      age: undefined,
      abv: undefined,
      description: '',
    });
  };

  const handleDeleteWhiskey = () => {
    if (!eventId || !whiskeyId || !whiskey) return;
    confirmAction(
      t('whiskeyDetail.confirmDelete', { name: whiskey.name }),
      async () => {
        await removeWhiskey.mutateAsync({
          eventId,
          whiskeyId,
        });
        navigate(`/events/${eventId}`);
      },
    );
  };

  if (isLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );
  if (!whiskey)
    return (
      <Text ta="center" c="red" py="xl">
        {t('whiskeyDetail.notFound')}
      </Text>
    );

  return (
    <Stack gap="lg">
      <Breadcrumbs separator="/" fz="0.9rem">
        <Anchor component={Link} to="/" fz="0.9rem">
          {t('whiskeyDetail.breadcrumb')}
        </Anchor>
        <Anchor component={Link} to={`/events/${eventId}`} fz="0.9rem">
          {event?.name ?? eventId}
        </Anchor>
        <Text c="dimmed" fz="0.9rem">
          {whiskey.name}
        </Text>
      </Breadcrumbs>

      <WhiskeyHeader
        whiskey={whiskey}
        averageRating={whiskey.averageRating}
        ratingCount={whiskey.ratingCount}
        actions={
          <Group gap="xs">
            {showEditForm && canDeleteWhiskey() && (
              <Button
                variant="outline"
                color="red"
                onClick={handleDeleteWhiskey}
                disabled={removeWhiskey.isPending}
              >
                {removeWhiskey.isPending
                  ? t('common.deleting')
                  : t('whiskeyDetail.deleteWhiskey')}
              </Button>
            )}
            {!showEditForm && canEditWhiskey() && (
              <Button variant="outline" onClick={startEditWhiskey}>
                {t('whiskeyDetail.editWhiskey')}
              </Button>
            )}
          </Group>
        }
      />

      {showEditForm && (
        <Paper
          component="form"
          withBorder
          shadow="sm"
          p="lg"
          onSubmit={handleWhiskeyEditSubmit}
        >
          <Stack gap="md">
            <Title order={2} ff="text">
              {t('whiskeyDetail.editWhiskey')}
            </Title>
            <WhiskeyImageField
              whiskey={whiskey}
              pendingImage={pendingImage}
              onPendingImageChange={setPendingImage}
              onRecognized={handleRecognized}
            />
            <WhiskeyFields
              form={editForm}
              onChange={(patch) => setEditForm((f) => ({ ...f, ...patch }))}
            />
            <Group justify="flex-end">
              <Button
                variant="default"
                onClick={() => {
                  setShowEditForm(false);
                  setPendingImage(null);
                  setEditForm({
                    name: '',
                    distillery: '',
                    region: '',
                    age: undefined,
                    abv: undefined,
                    description: '',
                  });
                }}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={updateWhiskey.isPending || uploadImage.isPending}
              >
                {updateWhiskey.isPending || uploadImage.isPending
                  ? t('common.saving')
                  : t('common.saveChanges')}
              </Button>
            </Group>
          </Stack>
        </Paper>
      )}

      {isAuthenticated && isTaster && (
        <Paper withBorder shadow="sm" p="lg">
          <Title order={2} mb="md">
            {t('whiskeyDetail.yourRating')}
          </Title>
          {myRating && !editMode ? (
            <Stack gap="xs" align="flex-start">
              <Text fz="2rem" fw={700} c="whisky.6">
                {myRating.score}/10
              </Text>
              {myRating.notes && (
                <Text c="dimmed" fs="italic">
                  {myRating.notes}
                </Text>
              )}
              <Group gap="xs">
                <Button
                  variant="outline"
                  onClick={() => {
                    // Imported scores may be finer than the 0.1 the API accepts.
                    setScore(Math.round(myRating.score * 10) / 10);
                    setNotes(myRating.notes ?? '');
                    setEditMode(true);
                  }}
                >
                  {t('common.edit')}
                </Button>
                <Button
                  variant="outline"
                  color="red"
                  onClick={handleDeleteRating}
                >
                  {t('common.remove')}
                </Button>
              </Group>
            </Stack>
          ) : (
            <form onSubmit={handleRate}>
              <Stack gap="md">
                <Input.Wrapper
                  label={t('whiskeyDetail.scoreLabel')}
                  labelElement="div"
                >
                  <Group gap={6}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <Button
                        key={n}
                        variant={wholeScore === n ? 'filled' : 'default'}
                        aria-pressed={wholeScore === n}
                        w={40}
                        h={40}
                        p={0}
                        fz="md"
                        onClick={() => setScore(n)}
                      >
                        {n}
                      </Button>
                    ))}
                  </Group>
                </Input.Wrapper>
                <Input.Wrapper
                  label={t('whiskeyDetail.decimalLabel')}
                  labelElement="div"
                >
                  <Group maw={500}>
                    <Slider
                      flex={1}
                      thumbLabel={t('whiskeyDetail.decimalLabel')}
                      label={null}
                      min={wholeScore ?? 0}
                      max={(wholeScore ?? 0) + 0.9}
                      step={0.1}
                      value={score ?? 0}
                      onChange={setScore}
                      disabled={score === null || score === 10}
                    />
                    <Text fz="1.5rem" fw={700} c="whisky.6" miw={80} ta="right">
                      {score ?? '—'}/10
                    </Text>
                  </Group>
                </Input.Wrapper>
                <Textarea
                  label={t('whiskeyDetail.notesLabel')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('whiskeyDetail.tastingNotesPlaceholder')}
                  rows={3}
                />
                <Group justify="flex-end">
                  {editMode && (
                    <Button
                      variant="default"
                      onClick={() => setEditMode(false)}
                    >
                      {t('common.cancel')}
                    </Button>
                  )}
                  <Button
                    type="submit"
                    disabled={score === null || upsertRating.isPending}
                  >
                    {upsertRating.isPending
                      ? t('common.saving')
                      : myRating
                        ? t('whiskeyDetail.updateRating')
                        : t('whiskeyDetail.submitRating')}
                  </Button>
                </Group>
              </Stack>
            </form>
          )}
        </Paper>
      )}

      {isAuthenticated && !isTaster && (
        <Paper withBorder p="lg" ta="center">
          <Text c="dimmed">{t('whiskeyDetail.tasterRequired')}</Text>
        </Paper>
      )}

      {!isAuthenticated && (
        <Paper withBorder p="lg" ta="center">
          <Button component={Link} to="/login">
            {t('whiskeyDetail.signInPrompt')}
          </Button>
        </Paper>
      )}

      <RatingsList ratings={ratings} />
    </Stack>
  );
}
