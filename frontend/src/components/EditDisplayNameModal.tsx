import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Group, Modal, Text, TextInput } from '@mantine/core';
import { useUpdateDisplayName } from '@/hooks/useUserProfile';

interface EditDisplayNameModalProps {
  currentName: string;
  onClose: () => void;
}

export default function EditDisplayNameModal({
  currentName,
  onClose,
}: EditDisplayNameModalProps) {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState(currentName);
  const [error, setError] = useState<string>('');
  const updateMutation = useUpdateDisplayName();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = displayName.trim();
    if (trimmed.length === 0) {
      setError(t('modals.validation.empty'));
      return;
    }
    if (trimmed.length > 50) {
      setError(t('modals.validation.tooLong'));
      return;
    }

    try {
      await updateMutation.mutateAsync(trimmed);
      onClose();
    } catch (err) {
      if (err && typeof err === 'object' && 'response' in err) {
        const e = err as { response?: { data?: { message?: string } } };
        setError(
          e.response?.data?.message ?? t('modals.validation.updateFailed'),
        );
      } else {
        setError(t('modals.validation.updateFailed'));
      }
    }
  };

  return (
    <Modal
      opened
      onClose={onClose}
      title={t('modals.updateDisplayName')}
      withCloseButton={false}
    >
      <Text c="dimmed" mb="md">
        {t('modals.descriptions.update')}
      </Text>
      <form onSubmit={handleSubmit}>
        <TextInput
          label={t('modals.displayName')}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={t('modals.displayNamePlaceholder')}
          maxLength={50}
          data-autofocus
        />
        {error && (
          <Alert color="red" mt="sm">
            {error}
          </Alert>
        )}
        <Group justify="flex-end" mt="lg">
          <Button
            variant="default"
            onClick={onClose}
            disabled={updateMutation.isPending}
          >
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending
              ? t('common.saving')
              : t('common.saveChanges')}
          </Button>
        </Group>
      </form>
    </Modal>
  );
}
