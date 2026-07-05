const MOCK_PACKAGES = [
  { id: "pkg-1", title: "Midterm Math Exam" },
  { id: "pkg-2", title: "Final English Exam" }
];

let MOCK_SESSIONS = [
  {
    id: "sess-1",
    exam_package_id: "pkg-1",
    session_name: "Morning Session - Room A",
    session_type: "Midterm",
    start_at: new Date(Date.now() + 86400000).toISOString(),
    end_at: new Date(Date.now() + 93600000).toISOString(),
    is_active: true,
  },
  {
    id: "sess-2",
    exam_package_id: "pkg-2",
    session_name: "Afternoon Session - Room B",
    session_type: "Final",
    start_at: new Date(Date.now() - 86400000).toISOString(),
    end_at: new Date(Date.now() - 79200000).toISOString(),
    is_active: false,
  }
];

const MOCK_STUDENTS = [
  { id: "stu-1", nis: "2023001", full_name: "Ahmad Rizki", current_classroom_name: "Grade 5A" },
  { id: "stu-2", nis: "2023002", full_name: "Budi Santoso", current_classroom_name: "Grade 5A" },
  { id: "stu-3", nis: "2023003", full_name: "Citra Kirana", current_classroom_name: "Grade 5B" },
  { id: "stu-4", nis: "2023004", full_name: "Dewi Lestari", current_classroom_name: "Grade 5B" },
  { id: "stu-5", nis: "2023005", full_name: "Eko Prasetyo", current_classroom_name: "Grade 6A" },
];

export const MockMyExamService = {
  getPackages: async () => {
    return [...MOCK_PACKAGES];
  },

  getSessions: async () => {
    return [...MOCK_SESSIONS];
  },

  getSessionById: async (id: string) => {
    return MOCK_SESSIONS.find(s => s.id === id) || null;
  },

  toggleSessionStatus: async (id: string, currentStatus: boolean) => {
    MOCK_SESSIONS = MOCK_SESSIONS.map(s =>
      s.id === id ? { ...s, is_active: !currentStatus } : s
    );
    return true;
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  saveSession: async (data: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...rest } = data;
    const newSession = {
       id: data.id || `sess-${Date.now()}`,
       ...rest
    };

    if (data.id) {
       MOCK_SESSIONS = MOCK_SESSIONS.map(s => s.id === data.id ? { ...s, ...rest } : s);
    } else {
       MOCK_SESSIONS.push(newSession);
    }
    return newSession;
  },

  getStudents: async () => {
    return [...MOCK_STUDENTS];
  },

  assignStudents: async (sessionId: string, studentIds: string[]) => {
    console.log(`Assigned ${studentIds.length} students to session ${sessionId}`);
    return true;
  }
};
