export interface ExamPublish {
  id: string;
  exam_package_id: string;
  published_by: string;
  published_at: string;
  allow_student_view: boolean;
  allow_parent_view: boolean;
}

export interface ExamPackage {
  id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
}

export interface ExamPublishWithPackage extends ExamPublish {
  exam_package?: ExamPackage;
}
