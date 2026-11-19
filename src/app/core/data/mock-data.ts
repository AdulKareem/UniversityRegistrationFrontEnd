import { Course, Department, Registration, Section, Student } from '../models/models';

/**
 * Sample data so every page has something to show.
 * Replace the services' use of these arrays with HttpClient calls when the Web API is ready.
 */
export const DEPARTMENTS: Department[] = [
  { id: 1, name: 'Computer Science', tone: 't-jade', icon: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14', description: 'Programming, algorithms, databases and software engineering.' },
  { id: 2, name: 'Business Administration', tone: 't-coral', icon: 'M5 19V10M12 19V5M19 19v-6M3 21h18', description: 'Management, accounting, marketing and entrepreneurship.' },
  { id: 3, name: 'Engineering', tone: 't-sky', icon: 'M12 3v6M12 15v6M3 12h6M15 12h6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', description: 'Electrical, civil and mechanical engineering fundamentals.' },
  { id: 4, name: 'Sciences', tone: 't-jade', icon: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', description: 'Mathematics, physics, chemistry and biology.' },
  { id: 5, name: 'Languages & Humanities', tone: 't-sky', icon: 'M4 6h16v11H9l-5 4zM9 11h6', description: 'English, Arabic, history, philosophy and communication.' },
  { id: 6, name: 'Law', tone: 't-coral', icon: 'M12 4v16M6 20h12M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8zM19 8l-2.5 6a3 3 0 0 0 5 0L19 8z', description: 'Legal systems, contracts and constitutional studies.' },
];

// export const COURSES: Course[] = [
//   { id: 1, code: 'CS101', name: 'Introduction to Programming', departmentId: 1, creditHours: 3, featured: true, description: 'Core programming ideas with C#: variables, control flow, functions and basic problem solving.' },
//   { id: 2, code: 'CS201', name: 'Data Structures', departmentId: 1, creditHours: 3, featured: true, description: 'Lists, stacks, queues, trees and hash tables, with a focus on choosing the right structure.' },
//   { id: 3, code: 'CS310', name: 'Database Systems', departmentId: 1, creditHours: 3, featured: true, description: 'Relational modelling, SQL, normalisation and working with Oracle databases.' },
//   { id: 4, code: 'CS330', name: 'Web Application Development', departmentId: 1, creditHours: 3, featured: false, description: 'Building web apps with ASP.NET Core Web API and an Angular front end.' },
//   { id: 5, code: 'BUS110', name: 'Principles of Management', departmentId: 2, creditHours: 3, featured: true, description: 'Planning, organising, leading and controlling in modern organisations.' },
//   { id: 6, code: 'BUS220', name: 'Financial Accounting', departmentId: 2, creditHours: 3, featured: false, description: 'Reading and preparing financial statements and understanding the accounting cycle.' },
//   { id: 7, code: 'ENG150', name: 'Engineering Mathematics', departmentId: 3, creditHours: 4, featured: false, description: 'Calculus and linear algebra applied to engineering problems.' },
//   { id: 8, code: 'ENG240', name: 'Electric Circuits', departmentId: 3, creditHours: 3, featured: false, description: 'Circuit laws, analysis techniques and first lab work with measurement tools.' },
//   { id: 9, code: 'SCI101', name: 'General Physics', departmentId: 4, creditHours: 4, featured: false, description: 'Mechanics, waves and thermodynamics with weekly lab sessions.' },
//   { id: 10, code: 'SCI120', name: 'Statistics', departmentId: 4, creditHours: 3, featured: false, description: 'Descriptive statistics, probability and basic inference.' },
//   { id: 11, code: 'LNG101', name: 'Academic English', departmentId: 5, creditHours: 2, featured: false, description: 'Reading, writing and presentation skills for university study.' },
//   { id: 12, code: 'LAW105', name: 'Introduction to Law', departmentId: 6, creditHours: 3, featured: false, description: 'Sources of law, court systems and the basics of legal reasoning.' },
// ];

export const SECTIONS: Section[] = [
  { id: 1, courseId: 1, name: 'Section A', instructor: 'Dr. Lina Haddad', schedule: 'Sun & Tue 09:00-10:30', capacity: 30, enrolled: 24 },
  { id: 2, courseId: 1, name: 'Section B', instructor: 'Dr. Omar Nasser', schedule: 'Mon & Wed 11:00-12:30', capacity: 25, enrolled: 25 },
  { id: 3, courseId: 2, name: 'Section A', instructor: 'Dr. Lina Haddad', schedule: 'Sun & Tue 11:00-12:30', capacity: 30, enrolled: 18 },
  { id: 4, courseId: 3, name: 'Section A', instructor: 'Dr. Rami Khalil', schedule: 'Mon & Wed 09:00-10:30', capacity: 28, enrolled: 26 },
  { id: 5, courseId: 3, name: 'Section B', instructor: 'Dr. Rami Khalil', schedule: 'Thu 10:00-13:00', capacity: 28, enrolled: 9 },
  { id: 6, courseId: 4, name: 'Section A', instructor: 'Eng. Sara Mansour', schedule: 'Sun & Tue 13:00-14:30', capacity: 25, enrolled: 12 },
  { id: 7, courseId: 5, name: 'Section A', instructor: 'Dr. Hala Saleh', schedule: 'Mon & Wed 09:00-10:30', capacity: 40, enrolled: 33 },
  { id: 8, courseId: 6, name: 'Section A', instructor: 'Dr. Yousef Barakat', schedule: 'Sun & Tue 14:00-15:30', capacity: 35, enrolled: 20 },
  { id: 9, courseId: 7, name: 'Section A', instructor: 'Dr. Tariq Amin', schedule: 'Sun, Tue & Thu 08:00-09:00', capacity: 40, enrolled: 37 },
  { id: 10, courseId: 8, name: 'Section A', instructor: 'Dr. Tariq Amin', schedule: 'Mon & Wed 13:00-14:30', capacity: 30, enrolled: 15 },
  { id: 11, courseId: 9, name: 'Section A', instructor: 'Dr. Maha Zayed', schedule: 'Sun & Tue 10:00-11:30', capacity: 35, enrolled: 35 },
  { id: 12, courseId: 10, name: 'Section A', instructor: 'Dr. Maha Zayed', schedule: 'Mon & Wed 10:00-11:30', capacity: 40, enrolled: 22 },
  { id: 13, courseId: 11, name: 'Section A', instructor: 'Ms. Dina Faris', schedule: 'Thu 09:00-11:00', capacity: 30, enrolled: 14 },
  { id: 14, courseId: 12, name: 'Section A', instructor: 'Dr. Khaled Jaber', schedule: 'Sun & Tue 12:00-13:30', capacity: 45, enrolled: 31 },
];

export const STUDENTS: Student[] = [
  { id: 1, name: 'Noor Al-Khatib', universityId: '20240001', email: 'noor.khatib@student.edu', major: 'Computer Science' },
  { id: 2, name: 'Ahmad Salem', universityId: '20240002', email: 'ahmad.salem@student.edu', major: 'Business Administration' },
  { id: 3, name: 'Layla Odeh', universityId: '20240003', email: 'layla.odeh@student.edu', major: 'Engineering' },
];

export const REGISTRATIONS: Registration[] = [
  { id: 1, studentId: 1, sectionId: 1, date: '2026-11-02', status: 'Active' },
  { id: 2, studentId: 1, sectionId: 4, date: '2026-11-02', status: 'Active' },
  { id: 3, studentId: 2, sectionId: 7, date: '2026-11-03', status: 'Active' },
  { id: 4, studentId: 3, sectionId: 9, date: '2026-11-04', status: 'Active' },
  { id: 5, studentId: 3, sectionId: 12, date: '2026-11-04', status: 'Cancelled' },
];
