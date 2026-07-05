export interface ExamPackage {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  randomize_questions: boolean;
  randomize_options: boolean;
  show_result_after_submit: boolean;
  status: string;
  created_at: string;
  created_by_teacher_id?: string;
  assessment_id?: string | null;
}

export interface QuestionBankItem {
  id: string;
  title: string;
  question_text: string;
  question_type: string;
  difficulty: string;
}

export interface PackageQuestion {
  id: string;
  exam_package_id: string;
  question_id: string;
  question_order: number;
  points: number;
  question_banks: QuestionBankItem | null;
}

export interface IMyExamService {
  // Exam Packages
  getPackages(page: number, pageSize: number, searchQuery: string): Promise<{ data: ExamPackage[]; count: number }>;
  getPackageById(id: string): Promise<ExamPackage | null>;
  createPackage(data: Partial<ExamPackage>): Promise<ExamPackage>;
  updatePackage(id: string, data: Partial<ExamPackage>): Promise<void>;

  // Package Questions
  getPackageQuestions(packageId: string): Promise<PackageQuestion[]>;
  updatePackageQuestionPoints(id: string, points: number): Promise<void>;
  deletePackageQuestion(id: string): Promise<void>;
  addQuestionsToPackage(packageId: string, questionIds: string[], nextOrder: number): Promise<void>;
  updatePackageQuestionsOrder(updates: { id: string; question_order: number }[]): Promise<void>;

  // Question Bank
  searchQuestionsForPicker(searchQuery: string, limit?: number): Promise<QuestionBankItem[]>;
}
