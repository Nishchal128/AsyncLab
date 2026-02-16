export interface User {
    id: string;
    email: string;
    username: string;
    streak?: number;
}

export interface Lesson {
    _id: string;
    title: string;
    description: string;
    order: number;
    category: 'core-js' | 'async-js' | 'nodejs';
    moduleTitle?: string;
    moduleOrder?: number;
    concepts?: Concept[];
}

export interface Concept {
    _id: string;
    lessonId: string;
    title: string;
    content: string;
    codeExamples: CodeExample[];
    order: number;
    practices?: Practice[];
}

export interface CodeExample {
    code: string;
    explanation: string;
}

export interface Practice {
    _id: string;
    conceptId: string;
    type: 'predict-output' | 'fix-code' | 'write-code';
    question: string;
    starterCode?: string;
    expectedOutput?: string;
    testCases?: TestCase[];
    hints?: string[];
    difficulty: 'easy' | 'medium' | 'hard';
}

export interface TestCase {
    input: any;
    expectedOutput: any;
}

export interface Progress {
    _id: string;
    userId: string;
    conceptId: string;
    completed: boolean;
    practicesCompleted: string[];
    lastAttemptDate: Date;
    score?: number;
}

export interface ProgressStats {
    totalConcepts: number;
    completedConcepts: number;
    totalLessons?: number;
    completedLessons?: number;
    totalModules?: number;
    completedModules?: number;
    completionRate: number;
    streak: number;
    lastActiveDate?: Date;
}

export interface LearningPathLesson {
    _id: string;
    title: string;
    description: string;
    order: number;
    conceptsTotal: number;
    conceptsCompleted: number;
    completed: boolean;
    nextConceptId: string | null;
}

export interface LearningPathModule {
    key: string;
    title: string;
    order: number;
    locked: boolean;
    completed: boolean;
    completionPercent: number;
    lessons: LearningPathLesson[];
}

export interface LearningPathPhase {
    id: string;
    title: string;
    order: number;
    completed: boolean;
    completionPercent: number;
    modules: LearningPathModule[];
}

export interface DashboardResponse {
    stats: ProgressStats;
    learningPath: LearningPathPhase[];
    continueLearning: {
        conceptId: string;
        conceptTitle: string;
        lessonId: string;
        lessonTitle: string;
        moduleTitle: string;
        moduleOrder: number;
        phase: string;
    } | null;
    recentActivity: Array<{
        conceptId: string | null;
        conceptTitle: string;
        lessonId: string | null;
        lessonTitle: string;
        moduleTitle: string;
        status: 'completed' | 'attempted';
        lastAttemptDate: string;
    }>;
    consistency: {
        streak: number;
        lastActiveDate?: string;
        status: 'inactive' | 'on-track' | 'needs-attention';
    };
}
