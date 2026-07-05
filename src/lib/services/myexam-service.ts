import { MockMyExamService } from './mock-myexam-service';

export const MyExamService = {
  getPackages: async () => {
    return MockMyExamService.getPackages();
  },

  getSessions: async () => {
    return MockMyExamService.getSessions();
  },

  getSessionById: async (id: string) => {
    return MockMyExamService.getSessionById(id);
  },

  toggleSessionStatus: async (id: string, currentStatus: boolean) => {
    return MockMyExamService.toggleSessionStatus(id, currentStatus);
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  saveSession: async (data: any) => {
    return MockMyExamService.saveSession(data);
  },

  getStudents: async () => {
    return MockMyExamService.getStudents();
  },

  assignStudents: async (sessionId: string, studentIds: string[]) => {
    return MockMyExamService.assignStudents(sessionId, studentIds);
  }
};
