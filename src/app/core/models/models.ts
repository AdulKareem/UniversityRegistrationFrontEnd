export interface Department {
  id: number;
  name: string;
  description: string;
  /** SVG path (24x24 viewBox) used for the department icon */
  icon: string;
  tone: 't-jade' | 't-sky' | 't-coral';
}

export interface Course {
  courseid: number;
  coursecode: string;
  coursename: string;
  coursedescription?: string | null;
  credithours: number;
  isfeatured?: number | null;   // 0 أو 1 وليس true/false
  departmentid: number;
  departmentName?: string;      // لا يأتي من الـ API إلا إذا أرجعته أنت
}

export type CourseInput = Omit<Course, 'courseid' | 'departmentName'>;

export interface Section {
  id: number;
  courseId: number;
  name: string;
  instructor: string;
  schedule: string;
  capacity: number;
  enrolled: number;
}

export interface Student {
  id: number;
  name: string;
  universityId: string;
  email: string;
  major: string;
}

export type RegistrationStatus = 'Active' | 'Cancelled';

export interface Registration {
  id: number;
  studentId: number;
  sectionId: number;
  date: string;
  status: RegistrationStatus;
}

export interface Result {
  ok: boolean;
  message: string;
}
