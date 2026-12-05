import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Group,
  NativeSelect,
  Paper,
  Table,
  Text,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useAuth } from '@/hooks/useAuth';
import {
  useAdminUsers,
  useSetUserRole,
  useDeleteUser,
  useResetPassword,
} from '@/hooks/useAdminUsers';
import TemporaryPasswordModal from '@/components/TemporaryPasswordModal';
import type { AppRole, TemporaryPassword } from '@/types';
import { confirmAction } from '@/lib/confirm';

const ROLE_OPTIONS: AppRole[] = ['anonymous', 'taster', 'admin'];

export default function UserManagementPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: users, isLoading, error } = useAdminUsers();
  const setUserRole = useSetUserRole();
  const deleteUser = useDeleteUser();
  const resetPassword = useResetPassword();
  const [issued, setIssued] = useState<
    (TemporaryPassword & { userName: string }) | null
  >(null);

  // Shows the server's message when it sent one, else the given fallback.
  const showError = (err: unknown, fallback: string) => {
    const e = err as { response?: { data?: { message?: string } } };
    notifications.show({
      color: 'red',
      message: e?.response?.data?.message ?? fallback,
    });
  };

  const handleResetPassword = (id: string, name: string) =>
    confirmAction(
      t('userManagement.confirmResetPassword', { name }),
      async () => {
        try {
          const result = await resetPassword.mutateAsync(id);
          setIssued({ ...result, userName: name });
        } catch (err) {
          showError(err, t('userManagement.resetPasswordFailed'));
        }
      },
    );

  const handleRemove = (id: string, name: string) =>
    confirmAction(t('userManagement.confirmRemove', { name }), async () => {
      try {
        await deleteUser.mutateAsync(id);
      } catch (err) {
        showError(err, t('userManagement.removeFailed'));
      }
    });

  const handleRoleChange = (id: string, role: AppRole) =>
    confirmAction(
      t('userManagement.confirmRoleChange', {
        role: t(`userManagement.roles.${role}`),
      }),
      async () => {
        try {
          await setUserRole.mutateAsync({ id, role });
        } catch (err) {
          showError(err, t('userManagement.updateFailed'));
        }
      },
    );

  if (isLoading)
    return (
      <Text ta="center" c="dimmed" py="xl">
        {t('common.loading')}
      </Text>
    );
  if (error)
    return (
      <Text ta="center" c="red" py="xl">
        {t('userManagement.loadFailed')}
      </Text>
    );

  return (
    <Box maw={900} mx="auto">
      <Title order={1} mb="lg">
        {t('userManagement.title')}
      </Title>

      {users?.length === 0 ? (
        <Text ta="center" c="dimmed" py="xl">
          {t('userManagement.emptyMessage')}
        </Text>
      ) : (
        <Paper withBorder shadow="sm">
          <Table.ScrollContainer minWidth={600} type="native">
            <Table
              verticalSpacing="sm"
              horizontalSpacing="md"
              styles={{
                th: {
                  textTransform: 'uppercase',
                  fontSize: '0.8rem',
                  letterSpacing: '0.03em',
                  color: 'var(--mantine-color-dimmed)',
                },
              }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>{t('userManagement.columns.email')}</Table.Th>
                  <Table.Th>{t('userManagement.columns.displayName')}</Table.Th>
                  <Table.Th>{t('userManagement.columns.role')}</Table.Th>
                  <Table.Th>
                    <VisuallyHidden>
                      {t('userManagement.columns.actions')}
                    </VisuallyHidden>
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {users?.map((u) => {
                  const isSelf = u.id === user?.id;
                  return (
                    <Table.Tr key={u.id}>
                      <Table.Td>
                        {u.authProvider === 'local' && u.username ? (
                          <>
                            {u.username}{' '}
                            <Text span c="dimmed" fz="0.8rem">
                              {t('userManagement.usernameAccount')}
                            </Text>
                          </>
                        ) : (
                          u.email
                        )}
                      </Table.Td>
                      <Table.Td>{u.displayName}</Table.Td>
                      <Table.Td>
                        <NativeSelect
                          aria-label={t('userManagement.columns.role')}
                          maw={160}
                          value={u.role}
                          disabled={isSelf || setUserRole.isPending}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as AppRole)
                          }
                          title={
                            isSelf
                              ? t('userManagement.cannotChangeSelf')
                              : undefined
                          }
                          data={ROLE_OPTIONS.map((role) => ({
                            value: role,
                            label: t(`userManagement.roles.${role}`),
                          }))}
                        />
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs" justify="flex-end" wrap="nowrap">
                          {u.authProvider === 'local' && !isSelf && (
                            <Button
                              variant="outline"
                              size="xs"
                              disabled={resetPassword.isPending}
                              onClick={() =>
                                handleResetPassword(u.id, u.displayName)
                              }
                              aria-label={t('userManagement.resetPasswordFor', {
                                name: u.displayName,
                              })}
                            >
                              {t('userManagement.resetPassword')}
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            color="red"
                            size="xs"
                            disabled={isSelf || deleteUser.isPending}
                            onClick={() => handleRemove(u.id, u.displayName)}
                            title={
                              isSelf
                                ? t('userManagement.cannotRemoveSelf')
                                : undefined
                            }
                            aria-label={t('userManagement.removeUser', {
                              name: u.displayName,
                            })}
                          >
                            {t('userManagement.remove')}
                          </Button>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Paper>
      )}
      {issued && (
        <TemporaryPasswordModal
          userName={issued.userName}
          temporaryPassword={issued.temporaryPassword}
          expiresAt={issued.expiresAt}
          onClose={() => setIssued(null)}
        />
      )}
    </Box>
  );
}
