import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Progress, ProgressDocument } from './schemas/progress.schema';
import { UpdateProgressDto } from './dto/progress.dto';
import { UsersService } from '../users/users.service';
import { Lesson, LessonDocument } from '../lessons/schemas/lesson.schema';
import { Concept, ConceptDocument } from '../concepts/schemas/concept.schema';

@Injectable()
export class ProgressService {
  constructor(
    @InjectModel(Progress.name) private progressModel: Model<ProgressDocument>,
    @InjectModel(Lesson.name) private lessonModel: Model<LessonDocument>,
    @InjectModel(Concept.name) private conceptModel: Model<ConceptDocument>,
    private usersService: UsersService,
  ) {}

  async updateProgress(userId: string, updateProgressDto: UpdateProgressDto): Promise<Progress> {
    const { conceptId, completed, practiceId, score } = updateProgressDto;

    let progress = await this.progressModel.findOne({ userId, conceptId }).exec();

    if (!progress) {
      progress = new this.progressModel({
        userId,
        conceptId,
        completed: false,
        practicesCompleted: [],
      });
    }

    if (completed !== undefined) {
      progress.completed = completed;
    }
    if (practiceId && !progress.practicesCompleted.includes(practiceId as any)) {
      progress.practicesCompleted.push(practiceId as any);
    }
    if (score !== undefined) {
      progress.score = score;
    }
    progress.lastAttemptDate = new Date();

    await progress.save();
    await this.updateUserStreak(userId);

    return progress;
  }

  async getUserProgress(userId: string): Promise<Progress[]> {
    return this.progressModel
      .find({ userId })
      .populate({
        path: 'conceptId',
        populate: { path: 'lessonId', select: 'title category moduleTitle moduleOrder order' },
      })
      .sort({ lastAttemptDate: -1 })
      .exec();
  }

  async getConceptProgress(userId: string, conceptId: string): Promise<Progress | null> {
    return this.progressModel.findOne({ userId, conceptId }).exec();
  }

  async getLearningPath(userId: string) {
    const [lessons, concepts, progressRows] = await Promise.all([
      this.lessonModel.find().sort({ category: 1, moduleOrder: 1, order: 1 }).lean().exec(),
      this.conceptModel.find().sort({ order: 1 }).lean().exec(),
      this.progressModel.find({ userId }).lean().exec(),
    ]);

    const progressByConcept = new Map(
      progressRows.map((row) => [String(row.conceptId), Boolean(row.completed)]),
    );

    const conceptsByLesson = new Map<string, typeof concepts>();
    for (const concept of concepts) {
      const lessonKey = String(concept.lessonId);
      const list = conceptsByLesson.get(lessonKey) ?? [];
      list.push(concept);
      conceptsByLesson.set(lessonKey, list);
    }

    const phaseMeta: Record<string, { title: string; order: number }> = {
      'core-js': { title: 'Core JavaScript', order: 1 },
      'async-js': { title: 'Asynchronous JavaScript', order: 2 },
      nodejs: { title: 'Node.js Fundamentals', order: 3 },
    };

    const phasesMap = new Map<string, any>();

    for (const lesson of lessons) {
      const phaseKey = lesson.category;
      if (!phasesMap.has(phaseKey)) {
        phasesMap.set(phaseKey, {
          id: phaseKey,
          title: phaseMeta[phaseKey]?.title ?? phaseKey,
          order: phaseMeta[phaseKey]?.order ?? 999,
          modules: [],
        });
      }

      const phase = phasesMap.get(phaseKey);
      const moduleKey = `${phaseKey}::${lesson.moduleOrder ?? 1}`;
      let module = phase.modules.find((m: any) => m.key === moduleKey);
      if (!module) {
        module = {
          key: moduleKey,
          title: lesson.moduleTitle ?? `Module ${lesson.moduleOrder ?? 1}`,
          order: lesson.moduleOrder ?? 1,
          locked: false,
          completed: false,
          completionPercent: 0,
          lessons: [],
        };
        phase.modules.push(module);
      }

      const lessonConcepts = conceptsByLesson.get(String(lesson._id)) ?? [];
      const completedConcepts = lessonConcepts.filter((concept) =>
        progressByConcept.get(String(concept._id)),
      ).length;
      const lessonCompleted =
        lessonConcepts.length > 0 && completedConcepts === lessonConcepts.length;
      const nextConcept =
        lessonConcepts.find((concept) => !progressByConcept.get(String(concept._id))) ??
        lessonConcepts[0];

      module.lessons.push({
        _id: String(lesson._id),
        title: lesson.title,
        description: lesson.description,
        order: lesson.order,
        conceptsTotal: lessonConcepts.length,
        conceptsCompleted: completedConcepts,
        completed: lessonCompleted,
        nextConceptId: nextConcept ? String(nextConcept._id) : null,
      });
    }

    const phases = Array.from(phasesMap.values())
      .sort((a, b) => a.order - b.order)
      .map((phase) => {
        phase.modules.sort((a: any, b: any) => a.order - b.order);

        for (const module of phase.modules) {
          const total = module.lessons.reduce((sum: number, lesson: any) => sum + lesson.conceptsTotal, 0);
          const done = module.lessons.reduce(
            (sum: number, lesson: any) => sum + lesson.conceptsCompleted,
            0,
          );
          module.completed = total > 0 && done === total;
          module.completionPercent = total > 0 ? Math.round((done / total) * 100) : 0;
        }

        const phaseTotal = phase.modules.reduce((sum: number, module: any) => {
          return sum + module.lessons.reduce((lSum: number, lesson: any) => lSum + lesson.conceptsTotal, 0);
        }, 0);
        const phaseDone = phase.modules.reduce((sum: number, module: any) => {
          return (
            sum +
            module.lessons.reduce((lSum: number, lesson: any) => lSum + lesson.conceptsCompleted, 0)
          );
        }, 0);

        phase.completed = phaseTotal > 0 && phaseDone === phaseTotal;
        phase.completionPercent = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;
        return phase;
      });

    const orderedModules: any[] = [];
    for (const phase of phases) {
      for (const module of phase.modules) {
        orderedModules.push(module);
      }
    }
    orderedModules.sort((a, b) => a.order - b.order);
    for (let i = 0; i < orderedModules.length; i += 1) {
      const current = orderedModules[i];
      const previous = orderedModules[i - 1];
      current.locked = previous ? !previous.completed : false;
    }

    return phases;
  }

  async getStats(userId: string) {
    const [allProgress, user, allConcepts, learningPath] = await Promise.all([
      this.progressModel.find({ userId }).exec(),
      this.usersService.findById(userId),
      this.conceptModel.countDocuments().exec(),
      this.getLearningPath(userId),
    ]);

    const completedConcepts = allProgress.filter((p) => p.completed).length;
    const completionRate = allConcepts > 0 ? (completedConcepts / allConcepts) * 100 : 0;

    const moduleCount = learningPath.reduce((sum, phase) => sum + phase.modules.length, 0);
    const completedModules = learningPath.reduce(
      (sum, phase) => sum + phase.modules.filter((module: any) => module.completed).length,
      0,
    );
    const lessonCount = learningPath.reduce(
      (sum, phase) => sum + phase.modules.reduce((mSum: number, module: any) => mSum + module.lessons.length, 0),
      0,
    );
    const completedLessons = learningPath.reduce(
      (sum, phase) =>
        sum +
        phase.modules.reduce(
          (mSum: number, module: any) => mSum + module.lessons.filter((lesson: any) => lesson.completed).length,
          0,
        ),
      0,
    );

    return {
      totalConcepts: allConcepts,
      completedConcepts,
      totalLessons: lessonCount,
      completedLessons,
      totalModules: moduleCount,
      completedModules,
      completionRate: Math.round(completionRate),
      streak: user?.streak || 0,
      lastActiveDate: user?.lastActiveDate,
    };
  }

  async getDashboard(userId: string) {
    const [stats, learningPath, recentProgress, allProgress, concepts] = await Promise.all([
      this.getStats(userId),
      this.getLearningPath(userId),
      this.progressModel
        .find({ userId })
        .populate({
          path: 'conceptId',
          populate: { path: 'lessonId', select: 'title category moduleTitle moduleOrder order' },
        })
        .sort({ lastAttemptDate: -1 })
        .limit(5)
        .lean()
        .exec(),
      this.progressModel.find({ userId }).lean().exec(),
      this.conceptModel.find().sort({ order: 1 }).lean().exec(),
    ]);

    const completedConcepts = new Set(
      allProgress.filter((item) => item.completed).map((item) => String(item.conceptId)),
    );
    const nextConcept = concepts.find((concept) => !completedConcepts.has(String(concept._id)));

    let continueLearning: any = null;
    if (nextConcept) {
      const lesson = await this.lessonModel.findById(nextConcept.lessonId).lean().exec();
      continueLearning = {
        conceptId: String(nextConcept._id),
        conceptTitle: nextConcept.title,
        lessonId: String(nextConcept.lessonId),
        lessonTitle: lesson?.title ?? 'Lesson',
        moduleTitle: lesson?.moduleTitle ?? 'Module 1',
        moduleOrder: lesson?.moduleOrder ?? 1,
        phase: lesson?.category ?? 'core-js',
      };
    }

    const recentActivity = recentProgress.map((item) => {
      const concept = item.conceptId as any;
      const lesson = concept?.lessonId as any;
      return {
        conceptId: concept?._id ? String(concept._id) : null,
        conceptTitle: concept?.title ?? 'Concept',
        lessonId: lesson?._id ? String(lesson._id) : null,
        lessonTitle: lesson?.title ?? 'Lesson',
        moduleTitle: lesson?.moduleTitle ?? 'Module',
        status: item.completed ? 'completed' : 'attempted',
        lastAttemptDate: item.lastAttemptDate,
      };
    });

    const lastActiveDate = stats.lastActiveDate ? new Date(stats.lastActiveDate) : null;
    const now = new Date();
    const daysSinceActive = lastActiveDate
      ? Math.floor((now.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return {
      stats,
      learningPath,
      continueLearning,
      recentActivity,
      consistency: {
        streak: stats.streak,
        lastActiveDate: stats.lastActiveDate,
        status:
          daysSinceActive === null ? 'inactive' : daysSinceActive <= 1 ? 'on-track' : 'needs-attention',
      },
    };
  }

  private async updateUserStreak(userId: string): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) return;

    const now = new Date();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;

    let newStreak = user.streak || 0;

    if (!lastActive) {
      newStreak = 1;
    } else {
      const daysDiff = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiff === 0) {
        return;
      } else if (daysDiff === 1) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    }

    await this.usersService.updateStreak(userId, newStreak, now);
  }
}
