import { useState, useEffect } from 'react';
import { Outlet, Link, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ActionIcon,
  Anchor,
  Box,
  Burger,
  Button,
  Container,
  Flex,
  Group,
  Menu,
  Paper,
  Text,
} from '@mantine/core';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useRealtime } from '@/hooks/useRealtime';
import UsernameSetupModal from './UsernameSetupModal';
import EditDisplayNameModal from './EditDisplayNameModal';
import { LanguageSwitcher } from './LanguageSwitcher';
import { authApi } from '@/api/auth';

// The mobile menu keeps the header's dark-brown surface.
const menuStyles = {
  dropdown: {
    backgroundColor: 'var(--mantine-color-whisky-7)',
    borderColor: 'var(--mantine-color-whisky-7)',
  },
  item: { color: 'white', '--menu-item-hover': 'rgba(255, 255, 255, 0.12)' },
  divider: { borderColor: 'rgba(255, 255, 255, 0.25)' },
};

export default function Layout() {
  const { t } = useTranslation();
  const { user, isAuthenticated, isLoading, isAdmin, mustChangePassword } =
    useAuth();
  const location = useLocation();
  const {
    data: profile,
    isLoading: profileLoading,
    needsUsernameSetup,
  } = useUserProfile();
  const [showEditModal, setShowEditModal] = useState(false);
  const [setupDismissed, setSetupDismissed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useRealtime(isAuthenticated);

  // The burger disappears at the desktop breakpoint; close its menu with it.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handler = () => {
      if (mq.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const displayName = profile?.displayName ?? user?.name ?? '';
  const isNativeAccount = user?.provider === 'local';

  // Entra ID sessions are owned by SWA (/.auth/logout); native sessions are
  // an app cookie that only the API can clear.
  const handleNativeSignOut = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await authApi.logout();
    } finally {
      window.location.assign('/');
    }
  };

  // Signed in with a temporary password: nothing else works until it's changed.
  if (mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  const signOut = (
    <Anchor
      href="/.auth/logout"
      c="white"
      fz="0.95rem"
      onClick={isNativeAccount ? handleNativeSignOut : undefined}
    >
      {t('nav.signOut')}
    </Anchor>
  );
  // Half signed in with a temporary password: allow backing out.
  const backOut = (
    <Anchor href="/" c="white" fz="0.95rem" onClick={handleNativeSignOut}>
      {t('nav.signOut')}
    </Anchor>
  );

  return (
    <Flex direction="column" mih="100vh">
      <Paper
        component="header"
        bg="whisky.6"
        radius={0}
        shadow="sm"
        pos="sticky"
        top={0}
        style={{ zIndex: 100 }}
      >
        <Container size={1200} h={64}>
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Anchor
              component={Link}
              to="/"
              c="white"
              ff="heading"
              fz="1.5rem"
              fw={700}
              underline="never"
            >
              🥃{t('app.name')}
            </Anchor>
            <Group component="nav" gap="lg" visibleFrom="sm">
              <Anchor component={Link} to="/" c="white" fz="0.95rem">
                {t('nav.events')}
              </Anchor>
              <Anchor component={Link} to="/ranking" c="white" fz="0.95rem">
                {t('nav.ranking')}
              </Anchor>
              {!isLoading && isAdmin && (
                <Anchor
                  component={Link}
                  to="/admin/users"
                  c="white"
                  fz="0.95rem"
                >
                  {t('nav.userManagement')}
                </Anchor>
              )}
              {!isLoading &&
                (isAuthenticated ? (
                  <Group gap="xs">
                    <Text c="white" fz="0.9rem" opacity={0.9} mr="xs">
                      {displayName}
                    </Text>
                    <ActionIcon
                      variant="transparent"
                      onClick={() => setShowEditModal(true)}
                      title={t('nav.editDisplayNameTitle')}
                      aria-label={t('nav.editDisplayNameTitle')}
                    >
                      ✏️
                    </ActionIcon>
                    {isNativeAccount && (
                      <ActionIcon
                        component={Link}
                        to="/change-password"
                        variant="transparent"
                        title={t('nav.changePassword')}
                        aria-label={t('nav.changePassword')}
                      >
                        🔑
                      </ActionIcon>
                    )}
                    {signOut}
                  </Group>
                ) : mustChangePassword ? (
                  backOut
                ) : (
                  <Button
                    component={Link}
                    to="/login"
                    color="gold.5"
                    c="whisky.9"
                    size="xs"
                  >
                    {t('nav.signIn')}
                  </Button>
                ))}
              <LanguageSwitcher />
            </Group>
            <Group gap="xs" wrap="nowrap" hiddenFrom="sm">
              {isAuthenticated && !isLoading && (
                <Text c="white" fz="0.9rem" opacity={0.9} maw={160} truncate>
                  {displayName}
                </Text>
              )}
              <Menu
                opened={menuOpen}
                onChange={setMenuOpen}
                position="bottom-end"
                shadow="md"
                styles={menuStyles}
              >
                <Menu.Target>
                  <Burger
                    opened={menuOpen}
                    color="white"
                    size="sm"
                    aria-label={t('nav.openMenu')}
                  />
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item component={Link} to="/">
                    {t('nav.events')}
                  </Menu.Item>
                  <Menu.Item component={Link} to="/ranking">
                    {t('nav.ranking')}
                  </Menu.Item>
                  {!isLoading && isAdmin && (
                    <Menu.Item component={Link} to="/admin/users">
                      {t('nav.userManagement')}
                    </Menu.Item>
                  )}
                  <Box px="sm" py={6}>
                    <LanguageSwitcher />
                  </Box>
                  {!isLoading &&
                    (isAuthenticated ? (
                      <>
                        <Menu.Divider />
                        <Menu.Item
                          onClick={() => setShowEditModal(true)}
                          title={t('nav.editDisplayNameTitle')}
                        >
                          {t('nav.editName')}
                        </Menu.Item>
                        {isNativeAccount && (
                          <Menu.Item component={Link} to="/change-password">
                            {t('nav.changePassword')}
                          </Menu.Item>
                        )}
                        <Menu.Item
                          component="a"
                          href="/.auth/logout"
                          onClick={
                            isNativeAccount ? handleNativeSignOut : undefined
                          }
                        >
                          {t('nav.signOut')}
                        </Menu.Item>
                      </>
                    ) : mustChangePassword ? (
                      <Menu.Item
                        component="a"
                        href="/"
                        onClick={handleNativeSignOut}
                      >
                        {t('nav.signOut')}
                      </Menu.Item>
                    ) : (
                      <Menu.Item component={Link} to="/login">
                        {t('nav.signIn')}
                      </Menu.Item>
                    ))}
                </Menu.Dropdown>
              </Menu>
            </Group>
          </Group>
        </Container>
      </Paper>
      <Container component="main" size={1200} w="100%" py="xl" flex={1}>
        <Outlet />
      </Container>
      <Box
        component="footer"
        bg="whisky.7"
        c="rgba(255, 255, 255, 0.7)"
        ta="center"
        p="md"
        fz="0.85rem"
      >
        © 2026 {t('app.name')}
      </Box>
      {isAuthenticated &&
        !isLoading &&
        !profileLoading &&
        needsUsernameSetup &&
        !setupDismissed && (
          <UsernameSetupModal
            defaultName={user?.name ?? ''}
            onClose={() => setSetupDismissed(true)}
          />
        )}
      {showEditModal && (
        <EditDisplayNameModal
          currentName={displayName}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </Flex>
  );
}
