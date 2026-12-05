import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Paper,
  PasswordInput,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { authApi } from '@/api/auth';
import { useAuth } from '@/hooks/useAuth';
import { validateNewPassword } from '@/lib/password';

/**
 * Change password for native (username/password) accounts. Users who signed
 * in with an admin-issued temporary password are sent here and can't use
 * the rest of the app until they've chosen a new password.
 */
export default function ChangePasswordPage() {
  const { t } = useTranslation();
  const { user, isLoading, isAuthenticated, mustChangePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );

  const isNativeAccount = user?.provider === 'local';
  if (!mustChangePassword && !(isAuthenticated && isNativeAccount)) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError =
      newPassword === currentPassword
        ? 'auth.errors.passwordUnchanged'
        : validateNewPassword(newPassword, confirmPassword);
    if (validationError) {
      setError(t(validationError));
      return;
    }

    setSubmitting(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      // Full reload so identity picks up the new, unrestricted session.
      window.location.assign('/');
    } catch (err) {
      const response = (
        err as { response?: { status?: number; data?: { message?: string } } }
      )?.response;
      const status = response?.status;
      const expired = /expired/i.test(response?.data?.message ?? '');
      if (status === 401 && !expired) {
        window.location.assign('/login');
        return;
      }
      setError(
        t(
          expired
            ? 'auth.errors.tempPasswordExpired'
            : status === 429
              ? 'auth.errors.locked'
              : status === 400
                ? 'auth.errors.currentPasswordIncorrect'
                : 'auth.errors.generic',
        ),
      );
      setSubmitting(false);
    }
  };

  return (
    <Paper withBorder shadow="sm" p="xl" maw={400} mx="auto" my="xl">
      <Title order={1} fz="1.5rem" c="whisky.7" mb="xs">
        {t('auth.changePasswordTitle')}
      </Title>
      <Text c="dimmed" fz="0.95rem" mb="lg">
        {t(
          mustChangePassword
            ? 'auth.changePasswordRequired'
            : 'auth.changePasswordDescription',
        )}
      </Text>

      <form onSubmit={handleSubmit} noValidate>
        {/* Lets password managers associate the new password with the account. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={user?.name ?? ''}
          readOnly
          hidden
        />
        <Stack gap="md">
          <PasswordInput
            id="currentPassword"
            label={t(
              mustChangePassword
                ? 'auth.temporaryPassword'
                : 'auth.currentPassword',
            )}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
          />
          <PasswordInput
            id="newPassword"
            label={t('auth.newPassword')}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
          />
          <PasswordInput
            id="confirmPassword"
            label={t('auth.confirmNewPassword')}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />

          {error && <Alert color="red">{error}</Alert>}

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? t('auth.submitting') : t('auth.changePasswordSubmit')}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}
