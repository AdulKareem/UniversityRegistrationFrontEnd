/**
 * Models mirror the Web API contract and the database.
 * Sources of truth: 01_tables.sql (columns), 03_packages.sql (cursor columns) and the
 * API models (model_API.txt). All property names are lower-case: the API sends
 * Courseid / courseid / COURSEID depending on its serializer, and json-keys-interceptor
 * lower-cases every response key once, so the whole app can rely on this single spelling.
 */

// ---------- Departments ----------
export interface Department {
  departmentid: number;
  departmentname: string;
  coursecount?: number; // DEPARTMENT_PACKAGE.GetAllDepartments only
}
export type DepartmentInput = Pick<Department, 'departmentname'>;

// ---------- Courses ----------
export interface Course {
  courseid: number;
  coursecode: string;
  coursename: string;
  coursedescription?: string | null;
  credithours: number; // 1..6
  isfeatured: number | null; // NUMBER(1): 0 or 1 (API type: int?)
  departmentid: number;
  departmentname?: string; // join column returned by the COURSE_PACKAGE cursors
}
export type CourseInput = Omit<Course, 'courseid' | 'departmentname'>;

// ---------- Instructors ----------
export interface Instructor {
  instructorid: number;
  fullname: string;
  email: string;
  departmentid: number;
  departmentname?: string; // join column returned by the INSTRUCTOR_PACKAGE cursors
}
export type InstructorInput = Omit<Instructor, 'instructorid' | 'departmentname'>;

// ---------- Students ----------
export interface Student {
  studentid: number;
  universityid: string;
  fullname: string;
  email: string;
  departmentid: number; // the student's major
  major?: string; // DEPARTMENTNAME AS MAJOR (STUDENT_PACKAGE cursors)
}
export type StudentInput = Omit<Student, 'studentid' | 'major'>;

// ---------- Sections ----------
export type SectionStatus = 'Available' | 'Full';

export interface Section {
  sectionid: number;
  sectionnumber: number; // API type: byte
  capacity: number; // API type: byte
  courseid: number;
  instructorid: number;
  // join / computed columns returned by SECTION_PACKAGE
  coursecode?: string;
  coursename?: string;
  credithours?: number;
  instructorname?: string;
  registeredcount?: number;
  availableseats?: number;
  sectionstatus?: SectionStatus;
}
export type SectionInput = Pick<Section, 'sectionnumber' | 'capacity' | 'courseid' | 'instructorid'>;

// ---------- Section schedules ----------
export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface SectionSchedule {
  scheduleid: number;
  sectionid: number;
  dayofweek: DayOfWeek;
  starttime: string; // 'HH:MM'
  endtime: string; // 'HH:MM'
  roomnumber: string;
}
export type SectionScheduleInput = Omit<SectionSchedule, 'scheduleid'>;

// ---------- Registrations ----------
export type RegistrationStatus = 'Registered' | 'Cancelled';

export interface Registration {
  registrationid: number;
  registrationdate: string;
  registrationstatus: RegistrationStatus;
  studentid: number;
  universityid: string;
  studentname: string;
  sectionid: number;
  sectionnumber: number;
  courseid: number;
  coursecode: string;
  coursename: string;
  credithours: number;
  instructorname: string;
  departmentname: string;
}
export interface RegistrationRequest {
  studentid: number;
  sectionid: number;
}

// ---------- Dashboard (computed on the client) ----------
export interface DashboardSummary {
  totalstudents: number;
  totalcourses: number;
  totalsections: number;
  totalregistrations: number;
  sectionswithavailableseats: number;
  fullsections: number;
  totaldepartments: number;
  totalinstructors: number;
}

export interface DepartmentRegistrations {
  departmentid: number;
  departmentname: string;
  registrationcount: number;
}

// ---------- Authentication (POST api/User/login) ----------
export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

/** The signed-in user. PASSWORDHASH is never kept on the client. */
export interface AuthUser {
  userid: number;
  fullname: string;
  username: string;
  email: string;
  roleid?: number;
  rolename: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
