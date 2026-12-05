import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Anchor,
  Breadcrumbs,
  Button,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  useCatalogWhiskey,
  useUpdateWhiskey,
  useDeleteCatalogWhiskey,
  useUploadWhiskeyImage,
} from '@/hooks/useWhiskeys';
import { useWhiskeyRatingsGlobally } from '@/hooks/useRatings';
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

export default function CatalogWhiskeyDetailPage() {
  const { whiskeyId } = useParams<{
    whiskeyId: string;
  }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: whiskey, isLoading } = useCatalogWhiskey(whiskeyId!);
  const { data: ratings } = useWhiskeyRatingsGlobally(whiskeyId!);
  const { isTaster, user, isAdmin } = useAuth();

  const updateWhiskey = useUpdateWhiskey();
  const uploadImage = useUploadWhiskeyImage();
  const [pendingImage, setPendingImage] = useState<Blob | null>(null);
  const deleteWhiskey = useDeleteCatalogWhiskey();

  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState<UpdateCatalogWhiskeyInput>({
    name: '',
    distillery: '',
    region: '',
    age: undefined,
    abv: undefined,
    description: '',
  });

  const canEditWhiskey = (): boolean => {
    if (!whiskey) return false;
    if (isAdmin) return true;
    if (isTaster && user && whiskey.createdByUserId === user.id) return true;
    return false;
  };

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
    if (!whiskeyId || !whiskey) return;
    confirmAction(
      t('whiskeyDetail.confirmDelete', { name: whiskey.name }),
      async () => {
        try {
          await deleteWhiskey.mutateAsync(whiskeyId);
          navigate(`/ranking`);
        } catch (error: unknown) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const err = error as any;
          if (err.response?.status === 409) {
            notifications.show({
              color: 'red',
              message: t('whiskeyDetail.cannotDeleteLinked'),
            });
          } else {
            console.error(err);
            notifications.show({ color: 'red', message: t('common.error') });
          }
        }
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
        <Anchor component={Link} to="/ranking" fz="0.9rem">
          {t('ranking.title')}
        </Anchor>
        <Text c="dimmed" fz="0.9rem">
          {whiskey.name}
        </Text>
      </Breadcrumbs>

      <WhiskeyHeader
        whiskey={whiskey}
        averageRating={whiskey.globalAverageRating}
        ratingCount={whiskey.globalRatingCount}
        actions={
          <Group gap="xs">
            {showEditForm && canEditWhiskey() && (
              <Button
                variant="outline"
                color="red"
                onClick={handleDeleteWhiskey}
                disabled={deleteWhiskey.isPending}
              >
                {deleteWhiskey.isPending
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

      <RatingsList ratings={ratings} />
    </Stack>
  );
}
