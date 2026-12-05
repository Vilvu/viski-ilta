import { Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Text } from '@mantine/core';
import { useAuth } from '@/hooks/useAuth';

interface Props {
  children: React.ReactNode;
}

export default function TasterRoute({ children }: Props) {
  const { t } = useTranslation();
  const { isLoading, isTaster } = useAuth();
  const { eventId } = useParams<{ eventId: string }>();

  if (isLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );
  if (!isTaster) return <Navigate to={`/events/${eventId}`} replace />;
  return <>{children}</>;
}
