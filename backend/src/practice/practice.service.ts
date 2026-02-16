import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Practice, PracticeDocument, PracticeType } from './schemas/practice.schema';
import { CreatePracticeDto, SubmitPracticeDto } from './dto/practice.dto';
import { ConceptsService } from '../concepts/concepts.service';
import { ExecutionService } from '../execution/execution.service';

@Injectable()
export class PracticeService {
  constructor(
    @InjectModel(Practice.name) private practiceModel: Model<PracticeDocument>,
    private conceptsService: ConceptsService,
    private executionService: ExecutionService,
  ) {}

  async create(createPracticeDto: CreatePracticeDto): Promise<Practice> {
    const practice = new this.practiceModel(createPracticeDto);
    const savedPractice = await practice.save();

    await this.conceptsService.addPractice(
      createPracticeDto.conceptId,
      savedPractice._id.toString(),
    );

    return savedPractice;
  }

  async findAll(): Promise<Practice[]> {
    return this.practiceModel.find().exec();
  }

  async findById(id: string): Promise<Practice> {
    const practice = await this.practiceModel.findById(id).exec();
    if (!practice) {
      throw new NotFoundException(`Practice with ID ${id} not found`);
    }
    return practice;
  }

  async submit(submitPracticeDto: SubmitPracticeDto, _userId: string) {
    const practice = await this.findById(submitPracticeDto.practiceId);

    if (practice.type === PracticeType.PREDICT_OUTPUT) {
      return this.evaluatePredictOutput(practice, submitPracticeDto.userAnswer);
    }

    const userCode = submitPracticeDto.userCode ?? '';
    if (!userCode.trim()) {
      throw new BadRequestException('Code submission is required for this practice.');
    }

    if (practice.testCases && practice.testCases.length > 0) {
      const testResults = await this.runTestCases(userCode, practice.testCases);
      const allPassed = testResults.every((test) => test.passed);
      return {
        success: allPassed,
        message: allPassed ? 'All tests passed!' : 'Some tests failed',
        testResults,
      };
    }

    if (practice.expectedOutput) {
      const executionResult = await this.executionService.executeCode(userCode);
      const actual = this.normalizeOutput(executionResult.output);
      const expected = this.normalizeOutput(practice.expectedOutput);
      const passed = expected === actual;

      return {
        success: passed,
        message: passed ? 'Correct!' : 'Output does not match expected',
        output: executionResult.output,
        expectedOutput: practice.expectedOutput,
        error: executionResult.error,
      };
    }

    throw new BadRequestException('Practice is missing evaluation rules.');
  }

  private async evaluatePredictOutput(practice: Practice, userAnswer?: string) {
    if (!userAnswer?.trim()) {
      throw new BadRequestException('Answer is required for predict-output practice.');
    }

    const codeToRun = practice.starterCode || '';
    const executionResult = await this.executionService.executeCode(codeToRun);

    if (executionResult.error) {
      return {
        success: false,
        message: 'Practice code could not be executed',
        error: executionResult.error,
      };
    }

    const expected = this.normalizeOutput(
      practice.expectedOutput ?? executionResult.output ?? '',
    );
    const actual = this.normalizeOutput(userAnswer);
    const passed = expected === actual;

    return {
      success: passed,
      message: passed ? 'Correct output prediction!' : 'Prediction did not match.',
      expectedOutput: expected,
      yourAnswer: userAnswer,
      actualRuntimeOutput: executionResult.output,
    };
  }

  private async runTestCases(code: string, testCases: any[]): Promise<any[]> {
    const results: any[] = [];

    for (const testCase of testCases) {
      try {
        const wrapped = `
${code}
const __input = ${JSON.stringify(testCase.input)};
if (typeof main !== "function") {
  throw new Error("Define a function named main(input).");
}
const __value = await main(__input);
console.log(typeof __value === "object" ? JSON.stringify(__value) : String(__value));
`;

        const executionResult = await this.executionService.executeCode(wrapped);
        const actualOutput = this.normalizeOutput(executionResult.output);
        const expectedOutput = this.normalizeOutput(testCase.expectedOutput);
        const passed = !executionResult.error && actualOutput === expectedOutput;

        results.push({
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: executionResult.output,
          passed,
          error: executionResult.error,
        });
      } catch (error: any) {
        results.push({
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          error: error.message,
          passed: false,
        });
      }
    }

    return results;
  }

  private normalizeOutput(value: unknown): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value).trim();
  }

  async delete(id: string): Promise<void> {
    const result = await this.practiceModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Practice with ID ${id} not found`);
    }
  }
}
