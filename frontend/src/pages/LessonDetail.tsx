import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { lessonsAPI, conceptsAPI, progressAPI } from '../services/api';
import type { Lesson, Concept, Progress } from '../types';
import { routePaths } from '../router/routes';
import '../styles/LessonDetail.css';

const LessonDetail: React.FC = () => {
    const { phaseId, moduleOrder, lessonId } = useParams<{
        phaseId: string;
        moduleOrder: string;
        lessonId: string;
    }>();
    const [lesson, setLesson] = useState<Lesson | null>(null);
    const [concepts, setConcepts] = useState<Concept[]>([]);
    const [completedConceptIds, setCompletedConceptIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLesson = async () => {
            if (!lessonId) return;

            try {
                const lessonRes = await lessonsAPI.getById(lessonId);
                setLesson(lessonRes.data);
                const conceptsRes = await conceptsAPI.getAll(lessonId);

                const apiConcepts = Array.isArray(conceptsRes.data) ? conceptsRes.data : [];
                const lessonConcepts = Array.isArray((lessonRes.data as any)?.concepts)
                    ? (lessonRes.data as any).concepts
                    : [];

                const resolvedConcepts = apiConcepts.length > 0 ? apiConcepts : lessonConcepts;
                setConcepts(resolvedConcepts);

                const progressRes = await progressAPI.getUserProgress();
                const completed = new Set(
                    (progressRes.data as Progress[])
                        .filter((item) => item.completed)
                        .map((item: any) =>
                            typeof item.conceptId === 'string'
                                ? item.conceptId
                                : item.conceptId?._id,
                        )
                        .filter(Boolean),
                );
                setCompletedConceptIds(completed);
            } catch (error) {
                console.error('Error fetching lesson:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLesson();
    }, [lessonId]);

    if (loading) {
        return <div className="loading">Loading lesson...</div>;
    }

    if (!lesson) {
        return <div className="error">Lesson not found</div>;
    }

    const completedCount = concepts.filter((concept) => completedConceptIds.has(concept._id)).length;
    const completionPercent = concepts.length > 0 ? Math.round((completedCount / concepts.length) * 100) : 0;

    return (
        <div className="lesson-detail">
            <div className="lesson-header">
                <div className="concept-nav-links">
                    <Link
                        to={
                            phaseId && moduleOrder
                                ? routePaths.module(phaseId, moduleOrder)
                                : routePaths.dashboard()
                        }
                        className="back-link"
                    >
                        ← Back to Module
                    </Link>
                    <Link to={routePaths.dashboard()} className="back-link">
                        Go to Dashboard
                    </Link>
                </div>
                <h1>{lesson.title}</h1>
                <p className="lesson-description">{lesson.description}</p>
                <p className="lesson-description">
                    {lesson.moduleTitle || 'Module'} • {lesson.category}
                </p>
                <p className="lesson-description">
                    Progress: {completedCount}/{concepts.length} concepts ({completionPercent}%)
                </p>
            </div>

            <div className="concepts-list">
                <h2>Concepts</h2>
                {concepts.length === 0 ? (
                    <p className="empty-state">No concepts available yet.</p>
                ) : (
                    <div className="concepts-grid">
                        {concepts.map((concept, index) => (
                            <Link
                                key={concept._id}
                                to={
                                    phaseId && moduleOrder && lessonId
                                        ? routePaths.concept(phaseId, moduleOrder, lessonId, concept._id)
                                        : routePaths.dashboard()
                                }
                                className="concept-card"
                            >
                                <div className="concept-number">{index + 1}</div>
                                <h3>
                                    {concept.title} {completedConceptIds.has(concept._id) ? '✅' : ''}
                                </h3>
                                <div className="concept-meta">
                                    <span>{concept.practices?.length || 0} practices</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LessonDetail;
