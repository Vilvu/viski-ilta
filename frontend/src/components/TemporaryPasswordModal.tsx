import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Code, Group, Modal, Text } from '@mantine/core';

interface TemporaryPasswordModalProps {
  userName: string;
  temporaryPassword: string;
  expiresAt: string;
  onClose: () => void;
}

/**
 * Shows an admin-issued temporary password once. It isn't stored anywhere
 * the admin can see again, so the modal makes copying it easy.
 */
export default function TemporaryPasswordModal({
  userName,
  temporaryPassword,
  expiresAt,
  onClose,
}: TemporaryPasswordModalProps) {
  const { t, i18n } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword);
      setCopied(true);
    } catch {
      // Clipboard unavailable (e.g. insecure context): the password is
      // still selectable on screen.
    }
  };

  const expires = new Date(expiresAt).toLocaleString(i18n.language);

  return (
    // Shown only once, so it closes on Done alone: not Escape or a stray click.
    <Modal
      opened
      onClose={onClose}
      title={t('userManagement.tempPassword.title')}
      withCloseButton={false}
      closeOnEscape={false}
      closeOnClickOutside={false}
    >
      <Text mb="md">
        {t('userManagement.tempPassword.description', { name: userName })}
      </Text>
      <Group gap="xs" mb="md" wrap="nowrap">
        <Code
          data-testid="temporary-password"
          flex={1}
          p="sm"
          fz="1.1rem"
          style={{ userSelect: 'all', overflowWrap: 'anywhere' }}
        >
          {temporaryPassword}
        </Code>
        <Button variant="outline" onClick={handleCopy}>
          {copied
            ? t('userManagement.tempPassword.copied')
            : t('userManagement.tempPassword.copy')}
        </Button>
      </Group>
      <Text c="dimmed" fz="sm" mb="lg">
        {t('userManagement.tempPassword.expires', { expires })}
      </Text>
      <Group justify="flex-end">
        <Button onClick={onClose} data-autofocus>
          {t('userManagement.tempPassword.done')}
        </Button>
      </Group>
    </Modal>
  );
}
