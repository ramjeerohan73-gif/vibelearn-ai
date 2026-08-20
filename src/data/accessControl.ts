// Type definitions for managed access control
export interface ManagedCampus {
  id: string
  name: string
}

export interface ManagedTeacher {
  email: string
  classIds: string[]
  campusIds: string[]
}

export interface ManagedClass {
  id: string
  name: string
  campusId: string
  teacherEmail: string
}

export interface ManagedStudent {
  email: string
  classId: string
  campusId: string
}

export const managedAccessData = {
  adminEmails: ['admin@vibelearn.ai'],

  campuses: [
    { id: 'aga_khan_school', name: 'Aga Khan School' },
  ] satisfies ManagedCampus[],

  teachers: [
    {
      email: 'maheshwariganag15@gmail.com',
      classIds: ['class_10_a'],
      campusIds: ['aga_khan_school'],
    },
    {
      email: 'rearamjee@gmail.com',
      classIds: ['class_9_b'],
      campusIds: ['aga_khan_school'],
    },
    {
      email: 'sumandhamjee@gmail.com',
      classIds: ['class_8_c'],
      campusIds: ['aga_khan_school'],
    },
  ] satisfies ManagedTeacher[],

  classes: [
    {
      id: 'class_10_a',
      name: 'Class 10-A',
      campusId: 'aga_khan_school',
      teacherEmail: 'maheshwariganag15@gmail.com',
    },
    {
      id: 'class_9_b',
      name: 'Class 9-B',
      campusId: 'aga_khan_school',
      teacherEmail: 'rearamjee@gmail.com',
    },
    {
      id: 'class_8_c',
      name: 'Class 8-C',
      campusId: 'aga_khan_school',
      teacherEmail: 'sumandhamjee@gmail.com',
    },
  ] satisfies ManagedClass[],

  premiumStudents: [
    {
      email: 'kdr_305314@akesp.net',
      classId: 'class_10_a',
      campusId: 'aga_khan_school',
    },
    {
      email: 'rohanramjee1@gmail.com',
      classId: 'class_10_a',
      campusId: 'aga_khan_school',
    },
    {
      email: 'ramjeerohan73@gmail.com',
      classId: 'class_9_b',
      campusId: 'aga_khan_school',
    },
    {
      email: 'ramjeerohan@gmail.com',
      classId: 'class_9_b',
      campusId: 'aga_khan_school',
    },
    {
      email: 'rohanramjee684@gmail.com',
      classId: 'class_8_c',
      campusId: 'aga_khan_school',
    },
    {
      email: 'dhamjeesuman@gmail.com',
      classId: 'class_8_c',
      campusId: 'aga_khan_school',
    },
  ] satisfies ManagedStudent[],
}