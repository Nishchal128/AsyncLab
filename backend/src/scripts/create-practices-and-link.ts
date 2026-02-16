import * as fs from 'fs';
import * as path from 'path';
import mongoose, { Types } from 'mongoose';
import { Concept, ConceptSchema } from '../concepts/schemas/concept.schema';
import {
  Difficulty,
  Practice,
  PracticeSchema,
  PracticeType,
} from '../practice/schemas/practice.schema';

type PracticeTemplate = {
  type: PracticeType;
  question: string;
  starterCode?: string;
  expectedOutput?: string;
  testCases?: Array<{ input: any; expectedOutput: any }>;
  hints: string[];
  difficulty: Difficulty;
};

function loadDotEnvIfPresent() {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx < 0) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function getTemplate(title: string): PracticeTemplate {
  const normalized = title.toLowerCase();

  if (normalized.includes('variable') || normalized.includes('type')) {
    return {
      type: PracticeType.PREDICT_OUTPUT,
      question: 'Predict the output of this JavaScript snippet.',
      starterCode: `const name = "Learner";
let score = 21;
console.log(name);
console.log(typeof score);`,
      expectedOutput: 'Learner\nnumber',
      hints: ['Read each console.log in order.'],
      difficulty: Difficulty.EASY,
    };
  }

  if (normalized.includes('loop') || normalized.includes('condition')) {
    return {
      type: PracticeType.FIX_CODE,
      question: 'Fix the loop so it prints numbers 1 through 5.',
      starterCode: `for (let i = 1; i < 5; i++) {
  console.log(i);
}`,
      expectedOutput: '1\n2\n3\n4\n5',
      hints: ['Check the loop boundary condition.'],
      difficulty: Difficulty.EASY,
    };
  }

  if (normalized.includes('promise') || normalized.includes('async')) {
    return {
      type: PracticeType.WRITE_CODE,
      question: 'Write code that logs "done" after a resolved promise.',
      starterCode: `Promise.resolve("done")
  // add your code`,
      expectedOutput: 'done',
      hints: ['Use .then(...) or async/await.'],
      difficulty: Difficulty.MEDIUM,
    };
  }

  if (normalized.includes('server') || normalized.includes('http')) {
    return {
      type: PracticeType.WRITE_CODE,
      question:
        'Write a function main(path) that returns "ok" for "/health", otherwise "not found".',
      starterCode: `function main(path) {
  // your code
}`,
      testCases: [
        { input: '/health', expectedOutput: 'ok' },
        { input: '/users', expectedOutput: 'not found' },
      ],
      hints: ['Use if/else.'],
      difficulty: Difficulty.MEDIUM,
    };
  }

  return {
    type: PracticeType.PREDICT_OUTPUT,
    question: 'Predict the output of this code snippet.',
    starterCode: `console.log("hello world");`,
    expectedOutput: 'hello world',
    hints: ['Run mentally line by line.'],
    difficulty: Difficulty.EASY,
  };
}

async function run() {
  loadDotEnvIfPresent();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Set it in backend/.env or environment.');
  }

  await mongoose.connect(uri);

  const ConceptModel = mongoose.model(Concept.name, ConceptSchema);
  const PracticeModel = mongoose.model(Practice.name, PracticeSchema);

  const concepts = await ConceptModel.find().lean().exec();

  let created = 0;
  let linked = 0;

  for (const concept of concepts) {
    const existingPractices = await PracticeModel.find({ conceptId: concept._id })
      .select('_id')
      .lean()
      .exec();

    let practiceIds = existingPractices.map((p) => p._id as Types.ObjectId);

    if (practiceIds.length === 0) {
      const template = getTemplate(concept.title);
      const practice = await PracticeModel.create({
        conceptId: concept._id,
        type: template.type,
        question: template.question,
        starterCode: template.starterCode,
        expectedOutput: template.expectedOutput,
        testCases: template.testCases ?? [],
        hints: template.hints,
        difficulty: template.difficulty,
      });
      created += 1;
      practiceIds = [practice._id as Types.ObjectId];
    }

    await ConceptModel.findByIdAndUpdate(concept._id, { practices: practiceIds }).exec();
    linked += 1;
  }

  console.log(
    `Practice generation complete: ${created} created, ${linked} concepts linked/updated.`,
  );

  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
