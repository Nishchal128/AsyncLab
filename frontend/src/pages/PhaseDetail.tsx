import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Card, Container, Group, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { progressAPI } from '../services/api';
import type { LearningPathPhase } from '../types';
import { routePaths } from '../router/routes';

const PhaseDetail: React.FC = () => {
  const { phaseId } = useParams<{ phaseId: string }>();
  const [phase, setPhase] = useState<LearningPathPhase | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPhase = async () => {
      if (!phaseId) return;
      try {
        const res = await progressAPI.getLearningPath();
        const found = (res.data as LearningPathPhase[]).find((item) => item.id === phaseId) || null;
        setPhase(found);
      } catch (error) {
        console.error('Failed to fetch phase', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPhase();
  }, [phaseId]);

  if (loading) return <div className="loading">Loading phase...</div>;
  if (!phase) return <div className="loading">Phase not found</div>;

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <div>
            <Title order={2}>{phase.title}</Title>
            <Text c="dimmed">Completion {phase.completionPercent}%</Text>
          </div>
          <Group>
            <Button variant="subtle" component={Link} to={routePaths.dashboard()}>
              Dashboard
            </Button>
            <Badge size="lg" color={phase.completed ? 'teal' : 'blue'}>
              {phase.completed ? 'Completed' : 'In Progress'}
            </Badge>
          </Group>
        </Group>

        <Progress value={phase.completionPercent} size="lg" radius="xl" />

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          {phase.modules.map((module) => (
            <Card key={module.key} withBorder radius="lg" p="lg">
              <Group justify="space-between" mb="xs">
                <Text fw={700}>{module.title}</Text>
                <Badge color={module.locked ? 'gray' : module.completed ? 'teal' : 'blue'}>
                  {module.locked ? 'Locked' : module.completed ? 'Done' : 'Active'}
                </Badge>
              </Group>
              <Text size="sm" c="dimmed" mb="md">
                {module.lessons.length} lessons • {module.completionPercent}% complete
              </Text>
              <Progress value={module.completionPercent} mb="md" />
              <Button
                component={Link}
                to={routePaths.module(phase.id, module.order)}
                disabled={module.locked}
              >
                Open Module
              </Button>
            </Card>
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
};

export default PhaseDetail;
