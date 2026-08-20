# School Role-Based Access System

## Overview
This system implements strict role-based access control for students and teachers using Firestore `premium_users` collection.

## Core Logic

### User Login Flow
1. User logs in via Firebase Auth (email + password)
2. After login, system fetches user data from Firestore `premium_users` collection
3. Role and class/section/campus information is set in auth session

### Firestore Structure

**Collection:** `premium_users`

**Document ID:** email (normalized lowercase)

**Fields:**
- `email` (string) - User email
- `role` (string) - "student" or "teacher"
- `class` (string) - Class name (e.g., "10", "9", "8")
- `section` (string) - Section (e.g., "A", "B", "C")
- `campus` (string) - Campus name (e.g., "Aga Khan School")
- `premium` (boolean) - Premium status
- `active` (boolean) - Active status
- `createdAt` (string) - Creation timestamp

### Role Logic

**IF role == "student":**
- Show student dashboard
- Student can only see their own profile + allowed content
- No cross-user data access

**IF role == "teacher":**
- Show teacher dashboard
- Fetch ALL students WHERE:
  - `student.class === teacher.class`
  - `AND student.section === teacher.section`
  - `AND student.campus === teacher.campus`

### STRICT FILTERING RULE

Teachers can ONLY see students that match ALL THREE criteria:
1. Same class
2. Same section
3. Same campus

This ensures complete isolation between different teacher groups.

## Components Created

### 1. schoolRoleService.ts
Service for strict role-based filtering:
- `getStudentsForTeacher()` - Fetch students matching teacher's class + section + campus
- `getTeacherByEmail()` - Fetch teacher record by email
- `getStudentByEmail()` - Fetch student record by email
- `canTeacherAccessStudent()` - Check if teacher can access specific student

### 2. useSchoolRoleClassroom.ts
React hook for teacher classroom:
- Fetches teacher record from premium_users
- Filters students by strict class + section + campus rule
- Returns data in format compatible with TeacherDashboard components

### 3. Updated TeacherDashboard.tsx
- Now uses `useSchoolRoleClassroom` instead of `useTeacherClassroom`
- Displays student class, section, and campus information
- Shows filtering status indicators

### 4. seedSchoolRoleUsers.mjs
Script to seed test data into Firestore:
- Seeds 6 students and 3 teachers
- Uses exact email addresses and class/section/campus combinations specified
- Document IDs are normalized lowercase emails

## Test Data

### Students (6)
- kdr_305314@akesp.net | student | 10 | A | Aga Khan School
- rohanramjee1@gmail.com | student | 10 | A | Aga Khan School
- ramjeerohan73@gmail.com | student | 9 | B | Aga Khan School
- ramjeerohan@gmail.com | student | 9 | A | Aga Khan School
- rohanramjee684@gmail.com | student | 8 | C | Aga Khan School
- dhamjeesuman@gmail.com | student | 8 | C | Aga Khan School

### Teachers (3)
- maheshwariganag15@gmail.com | teacher | 10 | A | Aga Khan School
- rearamjee@gmail.com | teacher | 9 | B | Aga Khan School
- sumandhamjee@gmail.com | teacher | 8 | C | Aga Khan School

## Expected Behavior

### Teacher Login Example 1
**Teacher:** maheshwariganag15@gmail.com (Class 10, Section A, Aga Khan School)
**Will see:** kdr_305314@akesp.net, rohanramjee1@gmail.com
**Will NOT see:** Students from Class 9, 8, or different sections/campuses

### Teacher Login Example 2
**Teacher:** rearamjee@gmail.com (Class 9, Section B, Aga Khan School)
**Will see:** ramjeerohan73@gmail.com
**Will NOT see:** ramjeerohan@gmail.com (different section), students from Class 10/8

### Teacher Login Example 3
**Teacher:** sumandhamjee@gmail.com (Class 8, Section C, Aga Khan School)
**Will see:** rohanramjee684@gmail.com, dhamjeesuman@gmail.com
**Will NOT see:** Students from Class 9/10 or different sections/campuses

## Setup Instructions

### 1. Seed Test Data
Run the seed script to populate Firestore:

```bash
node scripts/seedSchoolRoleUsers.mjs
```

This will create/update 9 documents in the `premium_users` collection.

### 2. Create Firebase Auth Users
You need to create Firebase Auth users for each email address. You can do this via:
- Firebase Console → Authentication → Users → Add user
- Or programmatically using Firebase Admin SDK

**Important:** The email in Firebase Auth must match the email in Firestore premium_users (case-insensitive).

### 3. Test the System

**Test Teacher Access:**
1. Login as maheshwariganag15@gmail.com
2. Navigate to Teacher Dashboard
3. Go to Students section
4. Verify only Class 10-A students are visible

**Test Student Access:**
1. Login as kdr_305314@akesp.net
2. Navigate to Student Dashboard
3. Verify only own data is accessible

## Security Rules

### Firestore Security Rules
Ensure your Firestore rules restrict access to premium_users:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /premium_users/{email} {
      // Users can read their own record
      allow read: if request.auth != null && request.auth.token.email == email;
      
      // Only authenticated users can read (for teacher filtering)
      allow read: if request.auth != null;
      
      // No public writes
      allow write: if false;
    }
  }
}
```

## Integration with Existing Auth System

The system integrates with the existing auth flow:

1. **authService.ts** - Already fetches from premium_users via `getPremiumUserByEmail()`
2. **AuthContext.tsx** - Sets role, schoolClass, section, campus in session
3. **UserRoleContext.tsx** - Provides role-based access checks
4. **DashboardRouter.tsx** - Routes to appropriate dashboard based on role

No changes were made to the core authentication logic or Firebase configuration.

## Troubleshooting

### Teacher sees no students
- Verify teacher record exists in premium_users
- Check that teacher's class, section, campus match student records exactly
- Ensure all emails are normalized to lowercase in Firestore

### Student sees wrong dashboard
- Verify student role is set to "student" in premium_users
- Check that Firebase Auth email matches Firestore email

### Filtering not working
- Ensure useSchoolRoleClassroom hook is being used (not useTeacherClassroom)
- Check that premium_users collection has correct data structure
- Verify Firestore is accessible and configured correctly

## Files Modified/Created

### Created
- `src/services/schoolRoleService.ts` - Role-based filtering service
- `src/hooks/useSchoolRoleClassroom.ts` - Teacher classroom hook
- `scripts/seedSchoolRoleUsers.mjs` - Seed script

### Modified
- `src/data/premiumUsers.json` - Updated with test data
- `src/components/dashboard/TeacherDashboard.tsx` - Updated to use new filtering

### No Changes To
- Firebase configuration
- Authentication logic
- UI design (except data display updates)
- Existing services (authService, premiumUserService, etc.)
