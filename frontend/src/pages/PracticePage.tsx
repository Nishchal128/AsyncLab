import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { editor } from 'monaco-editor';
import { conceptsAPI, practiceAPI, executionAPI, progressAPI } from '../services/api';
import type { Concept, Practice } from '../types';
import CodeBlock from '../components/common/CodeBlock';
import { routePaths } from '../router/routes';
import '../styles/Practice.css';

const PracticePage: React.FC = () => {
  const { phaseId, moduleOrder, lessonId, conceptId, practiceId } = useParams<{
    phaseId: string;
    moduleOrder: string;
    lessonId: string;
    conceptId: string;
    practiceId: string;
  }>();
  const [practice, setPractice] = useState<Practice | null>(null);
  const [conceptPractices, setConceptPractices] = useState<Practice[]>([]);
  const [userCode, setUserCode] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [backendOutput, setBackendOutput] = useState<string>('');
  const [backendError, setBackendError] = useState<string>('');
  const [compileError, setCompileError] = useState<string>('');
  const [browserOutput, setBrowserOutput] = useState<string>('');
  const [browserError, setBrowserError] = useState<string>('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [starterCode, setStarterCode] = useState('');
  const [draftStatus, setDraftStatus] = useState('');
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const draftKey = useMemo(() => (practiceId ? `practice-draft-${practiceId}` : null), [practiceId]);

  useEffect(() => {
    const fetchPractice = async () => {
      if (!practiceId) return;

      try {
        const res = await practiceAPI.getById(practiceId);
        const practiceData = res.data as Practice;
        setPractice(practiceData);

        if (conceptId) {
          const conceptRes = await conceptsAPI.getById(conceptId);
          const concept = conceptRes.data as Concept;
          const linkedPractices = Array.isArray(concept.practices) ? concept.practices : [];
          setConceptPractices(linkedPractices);
        }

        if (practiceData.type === 'fix-code' || practiceData.type === 'write-code') {
          const initialCode = practiceData.starterCode || '';
          setUserCode(initialCode);
          setStarterCode(initialCode);
        }

        if (draftKey) {
          const draftRaw = localStorage.getItem(draftKey);
          if (draftRaw) {
            const draft = JSON.parse(draftRaw);
            if (typeof draft.userCode === 'string') setUserCode(draft.userCode);
            if (typeof draft.userAnswer === 'string') setUserAnswer(draft.userAnswer);
            setDraftStatus('Draft restored');
          }
        }
      } catch (error) {
        console.error('Error fetching practice:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPractice();
  }, [practiceId, conceptId, draftKey]);

  useEffect(() => {
    if (!draftKey || !practice || loading) return;
    const timeout = setTimeout(() => {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          userCode,
          userAnswer,
          updatedAt: new Date().toISOString(),
        }),
      );
      setDraftStatus('Draft saved');
    }, 350);

    return () => clearTimeout(timeout);
  }, [draftKey, practice, loading, userCode, userAnswer]);

  const handleRunCodeBackend = async () => {
    if (!userCode) return;
    setSubmitting(true);
    setBackendError('');
    setCompileError('');
    try {
      const codeToValidate = userCode;
      try {
        // Fast syntax validation before sandbox execution.
        // This catches compile-time issues quickly for user feedback.
        // eslint-disable-next-line no-new-func
        new Function(codeToValidate);
      } catch (error: any) {
        setCompileError(error?.message || 'Compilation failed');
        setSubmitting(false);
        return;
      }

      let codeToRun = userCode;
      if (practice?.testCases && practice.testCases.length > 0) {
        const sampleInput = practice.testCases[0].input;
        codeToRun = `
${userCode}
const __sampleInput = ${JSON.stringify(sampleInput)};
if (typeof main !== "function") {
  throw new Error("Define a function named main(input) for this practical.");
}
const __sampleResult = await main(__sampleInput);
console.log(typeof __sampleResult === "object" ? JSON.stringify(__sampleResult) : String(__sampleResult));
`;
      }

      const res = await executionAPI.runCode(codeToRun);
      setBackendOutput(res.data.output || '');
      setBackendError(res.data.error || '');
    } catch {
      setBackendError('Error executing code on backend.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunCodeBrowser = async () => {
    if (!userCode) return;

    setBrowserOutput('');
    setBrowserError('');
    const logs: string[] = [];
    const fakeConsole = {
      log: (...args: any[]) => logs.push(args.map((arg) => String(arg)).join(' ')),
      error: (...args: any[]) => logs.push(`ERROR: ${args.map((arg) => String(arg)).join(' ')}`),
    };

    try {
      const fn = new Function('console', `"use strict";\n${userCode}`);
      const result = fn(fakeConsole);
      if (result && typeof (result as Promise<any>).then === 'function') {
        await result;
      }
      setBrowserOutput(logs.join('\n') || 'No console output');
    } catch (error: any) {
      setBrowserError(error.message || 'Browser execution failed');
    }
  };

  const handleReset = () => {
    setUserCode(starterCode);
    setUserAnswer('');
    setBackendOutput('');
    setBackendError('');
    setCompileError('');
    setBrowserOutput('');
    setBrowserError('');
    if (draftKey) {
      localStorage.removeItem(draftKey);
      setDraftStatus('Draft cleared');
    }
  };

  const handleFormat = async () => {
    if (!editorRef.current) return;
    await editorRef.current.getAction('editor.action.formatDocument')?.run();
  };

  const handleSubmit = async () => {
    if (!practiceId || !practice) return;

    setSubmitting(true);
    try {
      const payload =
        practice.type === 'predict-output'
          ? { userAnswer }
          : { userCode };

      const res = await practiceAPI.submit(practiceId, payload);
      setResult(res.data);

      if (res.data.success && practice.conceptId) {
        await progressAPI.updateProgress(practice.conceptId, undefined, practiceId);
        if (draftKey) {
          localStorage.removeItem(draftKey);
          setDraftStatus('Draft cleared after successful submission');
        }
      }
    } catch (error: any) {
      setResult({
        success: false,
        message: error.response?.data?.message || 'Submission failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading practice...</div>;
  }

  if (!practice) {
    return <div className="error">Practice not found</div>;
  }

  const currentPracticeIndex = conceptPractices.findIndex((item) => item._id === practice._id);
  const previousPractice = currentPracticeIndex > 0 ? conceptPractices[currentPracticeIndex - 1] : null;
  const nextPractice =
    currentPracticeIndex >= 0 && currentPracticeIndex < conceptPractices.length - 1
      ? conceptPractices[currentPracticeIndex + 1]
      : null;

  return (
    <div className="practice-page">
      <div className="practice-header">
        <div className="practice-nav-links">
          <Link
            to={
              phaseId && moduleOrder && lessonId && conceptId
                ? routePaths.concept(phaseId, moduleOrder, lessonId, conceptId)
                : routePaths.dashboard()
            }
            className="back-link"
          >
            ← Back to Concept
          </Link>
          <Link to={routePaths.dashboard()} className="back-link">
            Go to Dashboard
          </Link>
          {previousPractice && phaseId && moduleOrder && lessonId && conceptId && (
            <Link
              to={routePaths.practice(phaseId, moduleOrder, lessonId, conceptId, previousPractice._id)}
              className="back-link"
            >
              ← Previous Practice
            </Link>
          )}
          {nextPractice && phaseId && moduleOrder && lessonId && conceptId && (
            <Link
              to={routePaths.practice(phaseId, moduleOrder, lessonId, conceptId, nextPractice._id)}
              className="back-link"
            >
              Next Practice →
            </Link>
          )}
        </div>
        <div className="practice-title">
          <h1>{practice.type.replace('-', ' ').toUpperCase()}</h1>
          <span className={`difficulty-badge ${practice.difficulty}`}>{practice.difficulty}</span>
        </div>
        {conceptPractices.length > 0 && currentPracticeIndex >= 0 && (
          <p className="practice-position">
            Practice {currentPracticeIndex + 1} of {conceptPractices.length}
          </p>
        )}
        {draftStatus && <p className="practice-position">{draftStatus}</p>}
      </div>

      <div className="practice-content">
        <div className="question-section">
          <h2>Question</h2>
          <p>{practice.question}</p>
        </div>

        {practice.type === 'predict-output' && (
          <div className="predict-output-section">
            {practice.starterCode && (
              <div className="code-display">
                <h3>Code:</h3>
                <CodeBlock code={practice.starterCode} />
              </div>
            )}
            <div className="answer-input">
              <h3>Your Answer:</h3>
              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Enter the expected output..."
                rows={4}
              />
            </div>
          </div>
        )}

        {(practice.type === 'fix-code' || practice.type === 'write-code') && (
          <div className="code-editor-section">
            <h3>{practice.type === 'fix-code' ? 'Fix the Code:' : 'Write Your Code:'}</h3>
            <CodeBlock
              code={userCode}
              editable={true}
              onChange={(value) => setUserCode(value || '')}
              onEditorMount={(editorInstance) => {
                editorRef.current = editorInstance;
              }}
              height="420px"
            />
            <div className="submit-section">
              <button onClick={handleRunCodeBrowser} className="run-btn" disabled={submitting}>
                Run in Browser
              </button>
              <button onClick={handleRunCodeBackend} className="run-btn" disabled={submitting}>
                Compile & Run (Sandbox)
              </button>
              <button onClick={handleFormat} className="run-btn" disabled={submitting}>
                Format Code
              </button>
              <button onClick={handleReset} className="run-btn" disabled={submitting}>
                Reset
              </button>
            </div>

            <div className="output-section">
              <h4>Compiler</h4>
              <pre>{compileError || 'No compile errors'}</pre>
            </div>
            <div className="output-section">
              <h4>Browser Console</h4>
              <pre>{browserOutput || 'No output'}</pre>
            </div>
            <div className="output-section">
              <h4>Backend Console</h4>
              <pre>{backendOutput || 'No output'}</pre>
            </div>
            <div className="output-section">
              <h4>Errors</h4>
              <pre>{browserError || backendError || 'No errors'}</pre>
            </div>
          </div>
        )}

        {practice.hints && practice.hints.length > 0 && (
          <details className="hints-section">
            <summary>Hints</summary>
            <ul>
              {practice.hints.map((hint, index) => (
                <li key={index}>{hint}</li>
              ))}
            </ul>
          </details>
        )}

        <div className="submit-section">
          <button
            onClick={handleSubmit}
            className="submit-btn"
            disabled={submitting || (practice.type === 'predict-output' && !userAnswer)}
          >
            {submitting ? 'Submitting...' : 'Submit Answer'}
          </button>
        </div>

        {result && (
          <div className={`result-section ${result.success ? 'success' : 'error'}`}>
            <h3>{result.success ? 'Correct' : 'Incorrect'}</h3>
            <p>{result.message}</p>
            {result.expectedOutput && (
              <p>
                Expected: <code>{result.expectedOutput}</code>
              </p>
            )}
            {result.yourAnswer && (
              <p>
                Your answer: <code>{result.yourAnswer}</code>
              </p>
            )}
            {result.testResults && (
              <div className="test-results">
                <h4>Test Results:</h4>
                {result.testResults.map((test: any, index: number) => (
                  <div key={index} className={`test-case ${test.passed ? 'passed' : 'failed'}`}>
                    <p>
                      Test {index + 1}: {test.passed ? 'Passed' : 'Failed'}
                    </p>
                    {!test.passed && (
                      <>
                        <p>Expected: {JSON.stringify(test.expectedOutput)}</p>
                        <p>Got: {JSON.stringify(test.actualOutput)}</p>
                        {test.error && <p>Error: {test.error}</p>}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PracticePage;
