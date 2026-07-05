import { ExamPublish, ExamPublishWithPackage } from './myexam-types';

const mockPublishes: ExamPublishWithPackage[] = [
  {
    id: 'pub-1',
    exam_package_id: 'pkg-1',
    published_by: 'teacher-1',
    published_at: new Date().toISOString(),
    allow_student_view: true,
    allow_parent_view: false,
    exam_package: {
      id: 'pkg-1',
      title: 'Midterm Math Exam',
      description: 'First semester midterm exam for Mathematics',
      status: 'active',
      created_at: new Date().toISOString(),
    }
  },
  {
    id: 'pub-2',
    exam_package_id: 'pkg-2',
    published_by: 'teacher-2',
    published_at: new Date().toISOString(),
    allow_student_view: true,
    allow_parent_view: true,
    exam_package: {
      id: 'pkg-2',
      title: 'Final Science Exam',
      description: 'End of year science exam',
      status: 'active',
      created_at: new Date().toISOString(),
    }
  }
];

export const MockExamPublishService = {
  getPublishes: async (): Promise<ExamPublishWithPackage[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...mockPublishes];
  },

  updatePublish: async (id: string, updates: Partial<ExamPublish>): Promise<ExamPublishWithPackage | null> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockPublishes.findIndex(p => p.id === id);
    if (index === -1) return null;

    const updatedPublish = { ...mockPublishes[index], ...updates };
    mockPublishes[index] = updatedPublish;
    return updatedPublish;
  },

  createPublish: async (publish: Omit<ExamPublish, 'id'>): Promise<ExamPublishWithPackage> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newPublish: ExamPublishWithPackage = {
      ...publish,
      id: `pub-${Date.now()}`,
      exam_package: {
        id: publish.exam_package_id,
        title: `Package ${publish.exam_package_id}`,
        description: 'New exam package',
        status: 'active',
        created_at: new Date().toISOString(),
      }
    };
    mockPublishes.push(newPublish);
    return newPublish;
  }
};
