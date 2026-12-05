import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Divider,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { authApi } from '@/api/auth';
import { validateNewPassword } from '@/lib/password';

type Mode = 'signIn' | 'register';

// Mirrors the server-side rules in api/src/functions/auth.ts.
const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,32}$/;

function errorKeyForStatus(status: number | undefined, mode: Mode): string {
  if (status === 401) return 'auth.errors.invalidCredentials';
  if (status === 409) return 'auth.errors.usernameTaken';
  if (status === 429) return 'auth.errors.locked';
  if (status === 400 && mode === 'register') {
    return 'auth.errors.usernameInvalid';
  }
  return 'auth.errors.generic';
}

export default function LoginPage() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>('signIn');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const switchMode = () => {
    setMode(isRegister ? 'signIn' : 'register');
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  const validate = (): string | null => {
    if (!isRegister) {
      return username && password ? null : 'auth.errors.invalidCredentials';
    }
    if (!USERNAME_PATTERN.test(username)) return 'auth.errors.usernameInvalid';
    return validateNewPassword(password, confirmPassword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(t(validationError));
      return;
    }

    setSubmitting(true);
    try {
      const credentials = { username: username.trim(), password };
      let mustChangePassword = false;
      if (isRegister) {
        await authApi.register(credentials);
      } else {
        ({ mustChangePassword = false } = await authApi.login(credentials));
      }
      // Full reload so identity and all cached queries pick up the session.
      window.location.assign(mustChangePassword ? '/change-password' : '/');
    } catch (err) {
      const response = (
        err as { response?: { status?: number; data?: { message?: string } } }
      )?.response;
      setError(
        t(
          /expired/i.test(response?.data?.message ?? '')
            ? 'auth.errors.tempPasswordExpired'
            : errorKeyForStatus(response?.status, mode),
        ),
      );
      setSubmitting(false);
    }
  };

  return (
    <Paper withBorder shadow="sm" p="xl" maw={400} mx="auto" my="xl">
      <Title order={1} fz="1.5rem" c="whisky.7" mb="xs">
        {t(isRegister ? 'auth.registerTitle' : 'auth.signInTitle')}
      </Title>
      <Text c="dimmed" fz="0.95rem" mb="lg">
        {t(isRegister ? 'auth.registerDescription' : 'auth.signInDescription')}
      </Text>

      <form onSubmit={handleSubmit} noValidate>
        <Stack gap="md">
          <TextInput
            id="username"
            label={t('auth.username')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={32}
            autoFocus
          />
          <PasswordInput
            id="password"
            label={t('auth.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && (
            <PasswordInput
              id="confirmPassword"
              label={t('auth.confirmPassword')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          )}

          {error && <Alert color="red">{error}</Alert>}

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting
              ? t('auth.submitting')
              : t(isRegister ? 'auth.registerSubmit' : 'auth.signInSubmit')}
          </Button>
        </Stack>
      </form>

      <Button
        variant="transparent"
        fullWidth
        mt="sm"
        td="underline"
        onClick={switchMode}
      >
        {t(isRegister ? 'auth.switchToSignIn' : 'auth.switchToRegister')}
      </Button>

      <Divider label={t('auth.or')} my="md" />

      <Button component="a" href="/.auth/login/aad" variant="default" fullWidth>
        {t('auth.microsoft')}
      </Button>
    </Paper>
  );
}
