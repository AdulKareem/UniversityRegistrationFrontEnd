/**
 * Models mirror the database columns / Web API JSON (lower-case column names).
 * Source of truth: 01_tables.sql and the cursors returned by 03_packages.sql.
 */

export interface Department {
  departmentid: number;
  departmentname: string;
  coursecount?: number; // GetAllDepartments
}
export type DepartmentInput = Pick<Department, 'departmentname'>;

export interface Course {
  courseid: number;
  coursecode: string;
  coursename: string;
  coursedescription?: string | null;
  credithours: number; // 1..6
  isfeatured: number; // 0 or 1 (NUMBER(1), not boolean)
  departmentid: number;
  departmentname?: string; // returned by the course cursors (join)
}
export type CourseInput = Omit<Course, 'courseid' | 'departmentname'>;

export interface Instructor {
  instructorid: number;
  fullname: string;
  email: string;
  departmentid: number;
  departmentname?: string;
  sectioncount?: number; // taken from the Sections list when the API includes it
}

export type InstructorInput = Omit<Instructor, 'instructorid' | 'departmentname'>;

export interface Student {
  studentid: number;
  universityid: string;
  fullname: string;
  email: string;
  departmentid: number; // the student's major
  major?: string; // DEPARTMENTNAME AS MAJOR
}
export type StudentInput = Omit<Student, 'studentid' | 'major'>;

export type SectionStatus = 'Available' | 'Full';

export interface Section {
  sectionid: number;
  sectionnumber: number;
  capacity: number;
  courseid: number;
  instructorid: number;
  // computed / joined by SECTION_PACKAGE
  coursecode?: string;
  coursename?: string;
  credithours?: number;
  instructorname?: string;
  registeredcount?: number;
  availableseats?: number;
  sectionstatus?: SectionStatus;
}
export type SectionInput = Pick<Section, 'sectionnumber' | 'capacity' | 'courseid' | 'instructorid'>;

export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface SectionSchedule {
  scheduleid: number;
  sectionid: number;
  sectionnumber?: number;
  dayofweek: DayOfWeek;
  starttime: string; // 'HH:MM'
  endtime: string; // 'HH:MM'
  roomnumber: string;
}

export type SectionScheduleInput = Pick<SectionSchedule, 'sectionid' | 'dayofweek' | 'starttime' | 'endtime' | 'roomnumber'>;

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

export interface AuthUser {
  userid: number;
  fullname: string;
  username: string;
  email: string;
  rolename: string;
}
export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface Result {
  ok: boolean;
  message: string;
}
