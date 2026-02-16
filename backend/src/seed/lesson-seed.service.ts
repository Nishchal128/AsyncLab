import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Lesson,
  LessonCategory,
  LessonDocument,
} from '../lessons/schemas/lesson.schema';
import { Concept, ConceptDocument } from '../concepts/schemas/concept.schema';
import {
  Difficulty,
  Practice,
  PracticeDocument,
  PracticeType,
} from '../practice/schemas/practice.schema';

type SeedPractice = {
  type: PracticeType;
  question: string;
  starterCode?: string;
  expectedOutput?: string;
  testCases?: Array<{ input: any; expectedOutput: any }>;
  hints: string[];
  difficulty: Difficulty;
};

type SeedConcept = {
  title: string;
  order: number;
  content: string;
  codeExamples: Array<{ code: string; explanation: string }>;
  practices: SeedPractice[];
};

type SeedLesson = {
  title: string;
  description: string;
  order: number;
  category: LessonCategory;
  moduleTitle: string;
  moduleOrder: number;
  concepts: SeedConcept[];
};

const LESSON_SEED_DATA: SeedLesson[] = [
  {
    title: 'JavaScript Basics',
    description: 'Learn variables, types, and control flow in JavaScript.',
    order: 1,
    category: LessonCategory.CORE_JS,
    moduleTitle: 'Module 1: JavaScript Fundamentals',
    moduleOrder: 1,
    concepts: [
      {
        title: 'Variables and Types',
        order: 1,
        content: `## Variables and Types

JavaScript lets you store values with \`let\`, \`const\`, and \`var\`.

- Use \`const\` by default
- Use \`let\` when value needs reassignment
- Avoid \`var\` in modern code

JavaScript values are dynamically typed, so a variable can hold different types over time.
`,
        codeExamples: [
          {
            code: `const name = "Nish";
let score = 10;
score = 20;
console.log(typeof name); // string
console.log(typeof score); // number`,
            explanation:
              'Use const for stable values and let for values that can change.',
          },
        ],
        practices: [
          {
            type: PracticeType.PREDICT_OUTPUT,
            question:
              'Predict the output of the code snippet shown below (including line breaks).',
            starterCode: `const city = "Austin";
let year = 2026;
console.log(city);
console.log(typeof year);`,
            expectedOutput: 'Austin\nnumber',
            hints: ['Track each console.log call line by line.'],
            difficulty: Difficulty.EASY,
          },
        ],
      },
      {
        title: 'Conditionals and Loops',
        order: 2,
        content: `## Conditionals and Loops

Use conditionals to branch logic and loops to repeat actions.

- \`if / else if / else\` for branching
- \`for\` for counted loops
- \`while\` when repetition depends on a condition
`,
        codeExamples: [
          {
            code: `for (let i = 1; i <= 3; i++) {
  if (i % 2 === 0) {
    console.log(i, "even");
  } else {
    console.log(i, "odd");
  }
}`,
            explanation:
              'This combines a loop with a conditional to categorize values.',
          },
        ],
        practices: [
          {
            type: PracticeType.FIX_CODE,
            question:
              'Fix the code so it prints numbers 1 through 5, each on a new line.',
            starterCode: `for (let i = 1; i < 5; i++) {
  console.log(i);
}`,
            expectedOutput: '1\n2\n3\n4\n5',
            hints: [
              'Check the loop condition.',
              'The final value should be included.',
            ],
            difficulty: Difficulty.EASY,
          },
        ],
      },
    ],
  },
  {
    title: 'Async JavaScript Foundations',
    description: 'Understand callbacks, promises, and async/await patterns.',
    order: 2,
    category: LessonCategory.ASYNC_JS,
    moduleTitle: 'Module 2: Async Patterns',
    moduleOrder: 2,
    concepts: [
      {
        title: 'Promises',
        order: 1,
        content: `## Promises

A Promise represents a value that may be available now, later, or never.

Promise states:
- pending
- fulfilled
- rejected

Use \`.then()\` for success and \`.catch()\` for errors.
`,
        codeExamples: [
          {
            code: `function getNumber() {
  return Promise.resolve(42);
}

getNumber()
  .then((value) => console.log(value))
  .catch((err) => console.error(err));`,
            explanation:
              'Promise.resolve creates an already fulfilled promise.',
          },
        ],
        practices: [
          {
            type: PracticeType.WRITE_CODE,
            question:
              'Write code that logs "done" after a resolved Promise completes.',
            starterCode: `Promise.resolve("done")
  // add your code here`,
            expectedOutput: 'done',
            hints: ['Use .then(...) on the Promise.'],
            difficulty: Difficulty.MEDIUM,
          },
        ],
      },
      {
        title: 'Async Await',
        order: 2,
        content: `## Async Await

\`async\` functions return promises.
\`await\` pauses within an async function until a promise settles.

This style often reads more clearly than long promise chains.
`,
        codeExamples: [
          {
            code: `async function fetchValue() {
  const value = await Promise.resolve("ready");
  console.log(value);
}

fetchValue();`,
            explanation: 'await unwraps the resolved value from a Promise.',
          },
        ],
        practices: [
          {
            type: PracticeType.FIX_CODE,
            question:
              'Fix the code so it correctly logs "ready" using async/await.',
            starterCode: `function run() {
  const result = await Promise.resolve("ready");
  console.log(result);
}

run();`,
            expectedOutput: 'ready',
            hints: [
              'await can only be used in async functions.',
              'Update the function declaration.',
            ],
            difficulty: Difficulty.MEDIUM,
          },
        ],
      },
    ],
  },
  {
    title: 'Node.js Fundamentals',
    description:
      'Learn module patterns and server-side JavaScript fundamentals.',
    order: 3,
    category: LessonCategory.NODEJS,
    moduleTitle: 'Module 3: Server-Side JavaScript',
    moduleOrder: 3,
    concepts: [
      {
        title: 'Node Modules',
        order: 1,
        content: `## Node Modules

Node.js code is usually split into modules.

- CommonJS: \`require\` and \`module.exports\`
- ESM: \`import\` and \`export\`

This project uses TypeScript and modern module tooling.
`,
        codeExamples: [
          {
            code: `function sum(a, b) {
  return a + b;
}

console.log(sum(2, 3));`,
            explanation:
              'In real apps, this function would usually live in its own module file.',
          },
        ],
        practices: [
          {
            type: PracticeType.PREDICT_OUTPUT,
            question: 'Predict what this script prints.',
            starterCode: `const nums = [1, 2, 3];
const total = nums.reduce((acc, n) => acc + n, 0);
console.log(total);`,
            expectedOutput: '6',
            hints: ['reduce accumulates values into a single result.'],
            difficulty: Difficulty.EASY,
          },
        ],
      },
      {
        title: 'Building Simple HTTP Servers',
        order: 2,
        content: `## Building Simple HTTP Servers

Node can serve HTTP requests directly, but frameworks like NestJS help with structure.

At a high level:
1. Receive request
2. Execute business logic
3. Return response
`,
        codeExamples: [
          {
            code: `const handler = (path) => {
  if (path === "/health") return "ok";
  return "not found";
};

console.log(handler("/health"));`,
            explanation: 'Basic request routing is conditional logic on a path.',
          },
        ],
        practices: [
          {
            type: PracticeType.WRITE_CODE,
            question:
              'Write a function named main that returns "ok" when input is "/health", otherwise "not found".',
            starterCode: `function main(path) {
  // your code
}`,
            testCases: [
              { input: '/health', expectedOutput: 'ok' },
              { input: '/users', expectedOutput: 'not found' },
            ],
            hints: ['Use a simple if statement.'],
            difficulty: Difficulty.MEDIUM,
          },
        ],
      },
    ],
  },
];

@Injectable()
export class LessonSeedService implements OnModuleInit {
  private readonly logger = new Logger(LessonSeedService.name);

  constructor(
    @InjectModel(Lesson.name) private lessonModel: Model<LessonDocument>,
    @InjectModel(Concept.name) private conceptModel: Model<ConceptDocument>,
    @InjectModel(Practice.name) private practiceModel: Model<PracticeDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedIfNeeded();
  }

  private async seedIfNeeded(): Promise<void> {
    const lessonCount = await this.lessonModel.countDocuments().exec();
    if (lessonCount > 0) {
      this.logger.log('Lesson seed skipped: existing lesson data found.');
      return;
    }

    this.logger.log('No lessons found. Seeding starter curriculum...');

    for (const lessonData of LESSON_SEED_DATA) {
      const lesson = await this.lessonModel.create({
        title: lessonData.title,
        description: lessonData.description,
        order: lessonData.order,
        category: lessonData.category,
        moduleTitle: lessonData.moduleTitle,
        moduleOrder: lessonData.moduleOrder,
        concepts: [],
      });

      const conceptIds: Types.ObjectId[] = [];

      for (const conceptData of lessonData.concepts) {
        const concept = await this.conceptModel.create({
          lessonId: lesson._id,
          title: conceptData.title,
          content: conceptData.content,
          codeExamples: conceptData.codeExamples,
          order: conceptData.order,
          practices: [],
        });

        const practiceIds: Types.ObjectId[] = [];

        for (const practiceData of conceptData.practices) {
          const practice = await this.practiceModel.create({
            conceptId: concept._id,
            type: practiceData.type,
            question: practiceData.question,
            starterCode: practiceData.starterCode,
            expectedOutput: practiceData.expectedOutput,
            testCases: practiceData.testCases ?? [],
            hints: practiceData.hints,
            difficulty: practiceData.difficulty,
          });
          practiceIds.push(practice._id as Types.ObjectId);
        }

        await this.conceptModel
          .findByIdAndUpdate(concept._id, { practices: practiceIds })
          .exec();
        conceptIds.push(concept._id as Types.ObjectId);
      }

      await this.lessonModel
        .findByIdAndUpdate(lesson._id, { concepts: conceptIds })
        .exec();
    }

    this.logger.log('Starter curriculum seeded successfully.');
  }
}
