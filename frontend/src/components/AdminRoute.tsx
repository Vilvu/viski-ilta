import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Text } from '@mantine/core';
import { useAuth } from '@/hooks/useAuth';

interface Props {
  children: React.ReactNode;
}

export default function AdminRoute({ children }: Props) {
  const { t } = useTranslation();
  const { isLoading, isAdmin } = useAuth();

  if (isLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}
