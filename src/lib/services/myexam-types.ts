export interface ExamPackage {
  id: string;
  title: string;
}

export interface ExamSession {
  id: string;
  exam_package_id: string;
  session_name: string;
  session_type: string;
  start_at: string;
  end_at: string;
  is_active: boolean;
}

export interface ExamSessionStudent {
  id: string;
  nis: string;
  full_name: string;
  current_classroom_name: string;
}
