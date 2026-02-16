import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { conceptsAPI, progressAPI } from '../services/api';
import type { Concept, Practice } from '../types';
import ReactMarkdown from 'react-markdown';
import CodeBlock from '../components/common/CodeBlock';
import { routePaths } from '../router/routes';
import '../styles/ConceptView.css';

const ConceptView: React.FC = () => {
    const { phaseId, moduleOrder, lessonId, conceptId } = useParams<{
        phaseId: string;
        moduleOrder: string;
        lessonId: string;
        conceptId: string;
    }>();
    const [concept, setConcept] = useState<Concept | null>(null);
    const [lessonConcepts, setLessonConcepts] = useState<Concept[]>([]);
    const [practices, setPractices] = useState<Practice[]>([]);
    const [loading, setLoading] = useState(true);
    const [completionMessage, setCompletionMessage] = useState('');

    useEffect(() => {
        const fetchConcept = async () => {
            if (!conceptId) return;

            try {
                const conceptRes = await conceptsAPI.getById(conceptId);
                const conceptData = conceptRes.data;
                setConcept(conceptData);
                const practicesFromConcept = Array.isArray((conceptData as any)?.practices)
                    ? (conceptData as any).practices
                    : [];
                setPractices(practicesFromConcept);

                const resolvedLessonId =
                    typeof conceptData.lessonId === 'string'
                        ? conceptData.lessonId
                        : conceptData.lessonId?._id;

                if (resolvedLessonId) {
                    const lessonConceptsRes = await conceptsAPI.getAll(resolvedLessonId);
                    setLessonConcepts(Array.isArray(lessonConceptsRes.data) ? lessonConceptsRes.data : []);
                }
            } catch (error) {
                console.error('Error fetching concept:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchConcept();
    }, [conceptId]);

    const markConceptComplete = async () => {
        if (!conceptId) return;
        try {
            await progressAPI.updateProgress(conceptId, true);
            setCompletionMessage('Concept marked as complete.');
        } catch (error) {
            console.error('Error updating progress:', error);
            setCompletionMessage('Failed to mark concept as complete.');
        }
    };

    const currentConceptIndex = useMemo(
        () => (concept ? lessonConcepts.findIndex((item) => item._id === concept._id) : -1),
        [lessonConcepts, concept],
    );
    const prevConcept = currentConceptIndex > 0 ? lessonConcepts[currentConceptIndex - 1] : null;
    const nextConcept =
        currentConceptIndex >= 0 && currentConceptIndex < lessonConcepts.length - 1
            ? lessonConcepts[currentConceptIndex + 1]
            : null;

    if (loading) {
        return <div className="loading">Loading concept...</div>;
    }

    if (!concept) {
        return <div className="error">Concept not found</div>;
    }

    const resolvedLessonId =
        lessonId ||
        (typeof concept.lessonId === 'string'
            ? concept.lessonId
            : (concept.lessonId as any)?._id);

    return (
        <div className="concept-view">
            <div className="concept-header">
                <div className="concept-nav-links">
                    <Link
                        to={
                            phaseId && moduleOrder && resolvedLessonId
                                ? routePaths.lesson(phaseId, moduleOrder, resolvedLessonId)
                                : routePaths.dashboard()
                        }
                        className="back-link"
                    >
                        ← Back to Lesson
                    </Link>
                    <Link to={routePaths.dashboard()} className="back-link">
                        Go to Dashboard
                    </Link>
                    {prevConcept && phaseId && moduleOrder && resolvedLessonId && (
                        <Link
                            to={routePaths.concept(phaseId, moduleOrder, resolvedLessonId, prevConcept._id)}
                            className="back-link"
                        >
                            ← Previous Concept
                        </Link>
                    )}
                    {nextConcept && phaseId && moduleOrder && resolvedLessonId && (
                        <Link
                            to={routePaths.concept(phaseId, moduleOrder, resolvedLessonId, nextConcept._id)}
                            className="back-link"
                        >
                            Next Concept →
                        </Link>
                    )}
                </div>
                <h1>{concept.title}</h1>
                {lessonConcepts.length > 0 && currentConceptIndex >= 0 && (
                    <p className="lesson-position">
                        Concept {currentConceptIndex + 1} of {lessonConcepts.length}
                    </p>
                )}
            </div>

            <div className="concept-content">
                <div className="markdown-content">
                    <ReactMarkdown>{concept.content}</ReactMarkdown>
                </div>

                {concept.codeExamples && concept.codeExamples.length > 0 && (
                    <div className="code-examples">
                        <h2>Code Examples</h2>
                        {concept.codeExamples.map((example, index) => (
                            <div key={index} className="code-example">
                                <CodeBlock code={example.code} />
                                <p className="example-explanation">{example.explanation}</p>
                            </div>
                        ))}
                    </div>
                )}

                <div className="concept-actions">
                    <button onClick={markConceptComplete} className="complete-btn">
                        Mark as Complete
                    </button>
                    {completionMessage && <p className="completion-message">{completionMessage}</p>}
                </div>

                {practices.length > 0 && (
                    <div className="practices-section">
                        <h2>Practice Exercises</h2>
                        <div className="practices-grid">
                            {practices.map((practice) => (
                                <Link
                                    key={practice._id}
                                    className="practice-card"
                                    to={
                                        phaseId && moduleOrder && resolvedLessonId && conceptId
                                            ? routePaths.practice(
                                                phaseId,
                                                moduleOrder,
                                                resolvedLessonId,
                                                conceptId,
                                                practice._id,
                                            )
                                            : routePaths.dashboard()
                                    }
                                >
                                    <div className={`difficulty-badge ${practice.difficulty}`}>
                                        {practice.difficulty}
                                    </div>
                                    <h3>{practice.type.replace('-', ' ')}</h3>
                                    <p>{practice.question.substring(0, 100)}...</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConceptView;
