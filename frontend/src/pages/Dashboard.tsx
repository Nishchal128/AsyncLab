import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor,
  Badge,
  Button,
  Card,
  Container,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconArrowRight, IconBolt, IconFlame, IconTarget } from '@tabler/icons-react';
import { progressAPI } from '../services/api';
import type { DashboardResponse } from '../types';
import { useAuth } from '../context/AuthContext';
import { routePaths } from '../router/routes';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await progressAPI.getDashboard();
        setData(res.data);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!data) return <div className="loading">Dashboard data not available.</div>;

  return (
    <Container size="xl" py="xl">
      <Paper radius="xl" p="xl" mb="xl" withBorder>
        <div>
          <Title order={2}>JavaScript Learning Platform</Title>
          <Text c="dimmed">Welcome, {user?.username || 'Learner'}!</Text>
        </div>
      </Paper>

      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" mb="lg">
        <Card withBorder radius="lg" p="lg">
          <Group>
            <ThemeIcon radius="xl" variant="light" color="orange">
              <IconFlame size={18} />
            </ThemeIcon>
            <Text fw={600}>Consistency</Text>
          </Group>
          <Text size="xl" fw={700} mt="sm">
            {data.consistency.streak} day streak
          </Text>
          <Badge mt="sm" variant="light">
            {data.consistency.status}
          </Badge>
        </Card>

        <Card withBorder radius="lg" p="lg">
          <Group>
            <ThemeIcon radius="xl" variant="light" color="blue">
              <IconTarget size={18} />
            </ThemeIcon>
            <Text fw={600}>Overall Completion</Text>
          </Group>
          <Text size="xl" fw={700} mt="sm">
            {data.stats.completionRate}%
          </Text>
          <Progress value={data.stats.completionRate} mt="sm" radius="xl" />
        </Card>

        <Card withBorder radius="lg" p="lg">
          <Group>
            <ThemeIcon radius="xl" variant="light" color="violet">
              <IconBolt size={18} />
            </ThemeIcon>
            <Text fw={600}>Concepts Completed</Text>
          </Group>
          <Text size="xl" fw={700} mt="sm">
            {data.stats.completedConcepts} / {data.stats.totalConcepts}
          </Text>
          <Text size="sm" c="dimmed" mt={4}>
            Lessons {data.stats.completedLessons || 0}/{data.stats.totalLessons || 0} • Modules{' '}
            {data.stats.completedModules || 0}/{data.stats.totalModules || 0}
          </Text>
        </Card>
      </SimpleGrid>

      {data.continueLearning && (
        <Paper withBorder radius="xl" p="lg" mb="lg">
          <Group justify="space-between" align="center">
            <div>
              <Text fw={700}>Continue Learning</Text>
              <Text c="dimmed">
                {data.continueLearning.moduleTitle} • {data.continueLearning.lessonTitle}
              </Text>
              <Text mt={4}>{data.continueLearning.conceptTitle}</Text>
            </div>
            <Button
              component={Link}
              to={routePaths.concept(
                data.continueLearning.phase,
                data.continueLearning.moduleOrder,
                data.continueLearning.lessonId,
                data.continueLearning.conceptId,
              )}
              rightSection={<IconArrowRight size={16} />}
            >
              Resume
            </Button>
          </Group>
        </Paper>
      )}

      <Stack gap="md">
        <Title order={3}>Structured Learning Flow</Title>
        {data.learningPath.map((phase) => (
          <Paper key={phase.id} withBorder radius="xl" p="lg">
            <Group justify="space-between" mb="sm">
              <Anchor component={Link} to={routePaths.phase(phase.id)} fw={700} size="lg">
                {phase.title}
              </Anchor>
              <Badge color={phase.completed ? 'teal' : 'blue'} variant="light">
                {phase.completionPercent}% complete
              </Badge>
            </Group>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="sm">
              {phase.modules.map((module) => (
                <Card key={module.key} withBorder radius="md" p="md">
                  <Group justify="space-between" mb={6}>
                    <Text fw={600}>{module.title}</Text>
                    <Badge color={module.locked ? 'gray' : module.completed ? 'teal' : 'blue'}>
                      {module.locked ? 'Locked' : module.completed ? 'Done' : 'Active'}
                    </Badge>
                  </Group>
                  <Progress value={module.completionPercent} mb="sm" />
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      {module.lessons.length} lessons
                    </Text>
                    <Button
                      size="xs"
                      variant="light"
                      component={Link}
                      to={routePaths.module(phase.id, module.order)}
                    >
                      Open Module
                    </Button>
                  </Group>
                </Card>
              ))}
            </SimpleGrid>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
};

export default Dashboard;
