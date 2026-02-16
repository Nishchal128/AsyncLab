import React, { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  AppShell,
  Avatar,
  Badge,
  Burger,
  Button,
  Group,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconArrowRight,
  IconBook2,
  IconLayoutDashboard,
  IconLogout,
  IconRoute,
} from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { progressAPI } from '../../services/api';
import type { DashboardResponse } from '../../types';
import { routePaths } from '../../router/routes';

const phaseLinks = [
  { id: 'core-js', label: 'Core JavaScript' },
  { id: 'async-js', label: 'Async JavaScript' },
  { id: 'nodejs', label: 'Node.js Fundamentals' },
];

const AppShellLayout: React.FC = () => {
  const [opened, { toggle }] = useDisclosure();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await progressAPI.getDashboard();
        setDashboard(res.data);
      } catch {
        setDashboard(null);
      }
    };
    fetchDashboard();
  }, []);

  const resumePath = useMemo(() => {
    const c = dashboard?.continueLearning;
    if (!c) return null;
    return routePaths.concept(c.phase, c.moduleOrder, c.lessonId, c.conceptId);
  }, [dashboard]);

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 300, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <IconRoute size={18} />
            <Title order={4}>AsyncLab</Title>
          </Group>
          <Group gap="xs">
            <Avatar color="indigo" radius="xl">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </Avatar>
            <Text fw={600}>{user?.username || 'User'}</Text>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <ScrollArea h="100%">
          <Stack gap="sm">
            <NavLink
              component={Link}
              to={routePaths.dashboard()}
              label="Dashboard"
              leftSection={<IconLayoutDashboard size={16} />}
              active={location.pathname === routePaths.dashboard()}
            />

            <Text fw={700} size="sm" mt="xs">
              Learning Phases
            </Text>
            {phaseLinks.map((phase) => (
              <NavLink
                key={phase.id}
                component={Link}
                to={routePaths.phase(phase.id)}
                label={phase.label}
                leftSection={<IconBook2 size={16} />}
                active={location.pathname.includes(`/phases/${phase.id}`)}
              />
            ))}

            {dashboard && (
              <>
                <Text fw={700} size="sm" mt="md">
                  Progress
                </Text>
                <Badge variant="light" color="blue">
                  {dashboard.stats.completionRate}% complete
                </Badge>
                <Text size="sm" c="dimmed">
                  {dashboard.stats.completedConcepts}/{dashboard.stats.totalConcepts} concepts
                </Text>
              </>
            )}

            {resumePath && (
              <Button
                component={Link}
                to={resumePath}
                variant="light"
                rightSection={<IconArrowRight size={14} />}
              >
                Resume learning
              </Button>
            )}

            <Button
              variant="subtle"
              color="gray"
              leftSection={<IconLogout size={16} />}
              onClick={logout}
            >
              Logout
            </Button>
          </Stack>
        </ScrollArea>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
};

export default AppShellLayout;
