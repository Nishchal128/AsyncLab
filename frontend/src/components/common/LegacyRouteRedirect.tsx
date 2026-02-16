import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { conceptsAPI, practiceAPI, progressAPI } from '../../services/api';
import { routePaths } from '../../router/routes';
import type { LearningPathPhase } from '../../types';

interface LegacyRouteRedirectProps {
  target: 'dashboard' | 'lesson' | 'concept' | 'practice';
}

const LegacyRouteRedirect: React.FC<LegacyRouteRedirectProps> = ({ target }) => {
  const params = useParams();
  const [to, setTo] = useState<string | null>(null);

  const lessonId = params.lessonId;
  const conceptId = params.conceptId;
  const practiceId = params.practiceId;

  const staticTarget = useMemo(() => {
    if (target === 'dashboard') return routePaths.dashboard();
    return null;
  }, [target]);

  useEffect(() => {
    const resolve = async () => {
      if (staticTarget) {
        setTo(staticTarget);
        return;
      }

      try {
        const learningPathRes = await progressAPI.getLearningPath();
        const learningPath = learningPathRes.data as LearningPathPhase[];

        const findLessonPath = (id: string) => {
          for (const phase of learningPath) {
            for (const module of phase.modules) {
              for (const lesson of module.lessons) {
                if (lesson._id === id) {
                  return {
                    phaseId: phase.id,
                    moduleOrder: module.order,
                    lessonId: lesson._id,
                  };
                }
              }
            }
          }
          return null;
        };

        if (target === 'lesson' && lessonId) {
          const path = findLessonPath(lessonId);
          setTo(path ? routePaths.lesson(path.phaseId, path.moduleOrder, path.lessonId) : routePaths.dashboard());
          return;
        }

        if (target === 'concept' && conceptId) {
          const conceptRes = await conceptsAPI.getById(conceptId);
          const concept = conceptRes.data;
          const resolvedLessonId =
            typeof concept.lessonId === 'string' ? concept.lessonId : concept.lessonId?._id;
          const lessonPath = resolvedLessonId ? findLessonPath(resolvedLessonId) : null;

          if (lessonPath && resolvedLessonId) {
            setTo(
              routePaths.concept(
                lessonPath.phaseId,
                lessonPath.moduleOrder,
                lessonPath.lessonId,
                conceptId,
              ),
            );
            return;
          }

          setTo(routePaths.dashboard());
          return;
        }

        if (target === 'practice' && practiceId) {
          const practiceRes = await practiceAPI.getById(practiceId);
          const practice = practiceRes.data;
          const resolvedConceptId =
            typeof practice.conceptId === 'string' ? practice.conceptId : practice.conceptId?._id;
          if (!resolvedConceptId) {
            setTo(routePaths.dashboard());
            return;
          }

          const conceptRes = await conceptsAPI.getById(resolvedConceptId);
          const concept = conceptRes.data;
          const resolvedLessonId =
            typeof concept.lessonId === 'string' ? concept.lessonId : concept.lessonId?._id;
          const lessonPath = resolvedLessonId ? findLessonPath(resolvedLessonId) : null;
          if (!lessonPath || !resolvedLessonId) {
            setTo(routePaths.dashboard());
            return;
          }

          setTo(
            routePaths.practice(
              lessonPath.phaseId,
              lessonPath.moduleOrder,
              lessonPath.lessonId,
              resolvedConceptId,
              practiceId,
            ),
          );
          return;
        }
      } catch (error) {
        console.error('Failed to resolve legacy route', error);
      }

      setTo(routePaths.dashboard());
    };

    resolve();
  }, [conceptId, lessonId, practiceId, staticTarget, target]);

  if (!to) {
    return <div className="loading">Redirecting...</div>;
  }

  return <Navigate to={to} replace />;
};

export default LegacyRouteRedirect;
