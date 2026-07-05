import { IMyExamService, ExamPackage, PackageQuestion, QuestionBankItem } from './myexam-service';
import { v4 as uuidv4 } from 'uuid';

// In-memory mock data
const MOCK_PACKAGES: ExamPackage[] = [
  {
    id: 'pkg-1',
    title: 'Midterm Math Exam',
    description: 'First semester midterm exam for 5th Grade',
    duration_minutes: 90,
    randomize_questions: true,
    randomize_options: true,
    show_result_after_submit: false,
    status: 'Active',
    created_at: new Date().toISOString(),
  },
  {
    id: 'pkg-2',
    title: 'Science Quiz',
    description: 'Weekly science quiz on the solar system',
    duration_minutes: 30,
    randomize_questions: false,
    randomize_options: false,
    show_result_after_submit: true,
    status: 'Draft',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  }
];

const MOCK_QUESTIONS: QuestionBankItem[] = [
  {
    id: 'q-1',
    title: 'Planets of the Solar System',
    question_text: 'Which planet is known as the Red Planet?',
    question_type: 'Multiple Choice',
    difficulty: 'Easy'
  },
  {
    id: 'q-2',
    title: 'Basic Addition',
    question_text: 'What is 5 + 7?',
    question_type: 'Multiple Choice',
    difficulty: 'Easy'
  },
  {
    id: 'q-3',
    title: 'Photosynthesis',
    question_text: 'Explain the process of photosynthesis.',
    question_type: 'Essay',
    difficulty: 'Medium'
  }
];

let MOCK_PACKAGE_QUESTIONS: PackageQuestion[] = [
  {
    id: 'pq-1',
    exam_package_id: 'pkg-1',
    question_id: 'q-2',
    question_order: 1,
    points: 10,
    question_banks: MOCK_QUESTIONS.find(q => q.id === 'q-2') || null
  },
  {
    id: 'pq-2',
    exam_package_id: 'pkg-2',
    question_id: 'q-1',
    question_order: 1,
    points: 5,
    question_banks: MOCK_QUESTIONS.find(q => q.id === 'q-1') || null
  },
  {
    id: 'pq-3',
    exam_package_id: 'pkg-2',
    question_id: 'q-3',
    question_order: 2,
    points: 15,
    question_banks: MOCK_QUESTIONS.find(q => q.id === 'q-3') || null
  }
];

class MockMyExamServiceImpl implements IMyExamService {
  async getPackages(page: number, pageSize: number, searchQuery: string): Promise<{ data: ExamPackage[]; count: number }> {
    let filtered = [...MOCK_PACKAGES];

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(p => p.title.toLowerCase().includes(lowerQuery));
    }

    // Sort descending by created_at
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const count = filtered.length;
    const from = (page - 1) * pageSize;
    const to = from + pageSize;
    const data = filtered.slice(from, to);

    return { data, count };
  }

  async getPackageById(id: string): Promise<ExamPackage | null> {
    return MOCK_PACKAGES.find(p => p.id === id) || null;
  }

  async createPackage(data: Partial<ExamPackage>): Promise<ExamPackage> {
    const newPackage: ExamPackage = {
      id: uuidv4(),
      title: data.title || 'Untitled',
      description: data.description || null,
      duration_minutes: data.duration_minutes || 60,
      randomize_questions: data.randomize_questions || false,
      randomize_options: data.randomize_options || false,
      show_result_after_submit: data.show_result_after_submit || false,
      status: data.status || 'Draft',
      created_at: new Date().toISOString(),
      created_by_teacher_id: data.created_by_teacher_id,
      assessment_id: data.assessment_id
    };

    MOCK_PACKAGES.push(newPackage);
    return newPackage;
  }

  async updatePackage(id: string, data: Partial<ExamPackage>): Promise<void> {
    const index = MOCK_PACKAGES.findIndex(p => p.id === id);
    if (index !== -1) {
      MOCK_PACKAGES[index] = { ...MOCK_PACKAGES[index], ...data };
    } else {
      throw new Error("Package not found");
    }
  }

  async getPackageQuestions(packageId: string): Promise<PackageQuestion[]> {
    return MOCK_PACKAGE_QUESTIONS
      .filter(pq => pq.exam_package_id === packageId)
      .sort((a, b) => a.question_order - b.question_order);
  }

  async updatePackageQuestionPoints(id: string, points: number): Promise<void> {
    const pq = MOCK_PACKAGE_QUESTIONS.find(item => item.id === id);
    if (pq) {
      pq.points = points;
    }
  }

  async deletePackageQuestion(id: string): Promise<void> {
    MOCK_PACKAGE_QUESTIONS = MOCK_PACKAGE_QUESTIONS.filter(item => item.id !== id);
  }

  async addQuestionsToPackage(packageId: string, questionIds: string[], nextOrder: number): Promise<void> {
    const newItems: PackageQuestion[] = questionIds.map((qId, idx) => ({
      id: uuidv4(),
      exam_package_id: packageId,
      question_id: qId,
      question_order: nextOrder + idx,
      points: 1,
      question_banks: MOCK_QUESTIONS.find(q => q.id === qId) || null
    }));

    MOCK_PACKAGE_QUESTIONS.push(...newItems);
  }

  async updatePackageQuestionsOrder(updates: { id: string; question_order: number }[]): Promise<void> {
    updates.forEach(update => {
      const pq = MOCK_PACKAGE_QUESTIONS.find(item => item.id === update.id);
      if (pq) {
        pq.question_order = update.question_order;
      }
    });
  }

  async searchQuestionsForPicker(searchQuery: string, limit: number = 50): Promise<QuestionBankItem[]> {
    let filtered = [...MOCK_QUESTIONS];
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(q => q.title.toLowerCase().includes(lowerQuery));
    }
    return filtered.slice(0, limit);
  }
}

export const MockMyExamService = new MockMyExamServiceImpl();
