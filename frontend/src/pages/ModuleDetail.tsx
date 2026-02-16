import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Card, Container, Group, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { progressAPI } from '../services/api';
import type { LearningPathModule, LearningPathPhase } from '../types';
import { routePaths } from '../router/routes';

const ModuleDetail: React.FC = () => {
  const { phaseId, moduleOrder } = useParams<{ phaseId: string; moduleOrder: string }>();
  const [phase, setPhase] = useState<LearningPathPhase | null>(null);
  const [moduleData, setModuleData] = useState<LearningPathModule | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModule = async () => {
      if (!phaseId || !moduleOrder) return;
      try {
        const res = await progressAPI.getLearningPath();
        const phases = res.data as LearningPathPhase[];
        const selectedPhase = phases.find((item) => item.id === phaseId) || null;
        const selectedModule =
          selectedPhase?.modules.find((item) => String(item.order) === moduleOrder) || null;
        setPhase(selectedPhase);
        setModuleData(selectedModule);
      } catch (error) {
        console.error('Failed to fetch module', error);
      } finally {
        setLoading(false);
      }
    };

    fetchModule();
  }, [phaseId, moduleOrder]);

  if (loading) return <div className="loading">Loading module...</div>;
  if (!phase || !moduleData) return <div className="loading">Module not found</div>;

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <div>
            <Title order={2}>{moduleData.title}</Title>
            <Text c="dimmed">
              {phase.title} • {moduleData.completionPercent}% complete
            </Text>
          </div>
          <Group>
            <Button variant="subtle" component={Link} to={routePaths.phase(phase.id)}>
              Back to Phase
            </Button>
            <Badge color={moduleData.locked ? 'gray' : moduleData.completed ? 'teal' : 'blue'}>
              {moduleData.locked ? 'Locked' : moduleData.completed ? 'Done' : 'Active'}
            </Badge>
          </Group>
        </Group>

        <Progress value={moduleData.completionPercent} size="lg" radius="xl" />

        {moduleData.locked ? (
          <Card withBorder radius="lg" p="lg">
            <Text>This module is locked. Complete the previous module to unlock it.</Text>
          </Card>
        ) : (
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {moduleData.lessons.map((lesson) => (
              <Card key={lesson._id} withBorder radius="lg" p="lg">
                <Text fw={700}>{lesson.title}</Text>
                <Text c="dimmed" size="sm" mb="md">
                  {lesson.description}
                </Text>
                <Progress
                  value={lesson.conceptsTotal > 0 ? (lesson.conceptsCompleted / lesson.conceptsTotal) * 100 : 0}
                  mb="sm"
                />
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">
                    {lesson.conceptsCompleted}/{lesson.conceptsTotal} concepts
                  </Text>
                  <Button
                    size="xs"
                    component={Link}
                    to={routePaths.lesson(phase.id, moduleData.order, lesson._id)}
                  >
                    Open Lesson
                  </Button>
                </Group>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  );
};

export default ModuleDetail;
