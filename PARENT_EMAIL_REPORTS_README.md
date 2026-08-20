# Parent Email Onboarding & Weekly Progress Reports

This document describes the implementation of the Parent Email onboarding flow and Weekly Parent Progress Reports feature for VibeLearn AI.

## Overview

This feature adds two main capabilities to the VibeLearn AI platform:

1. **Parent Email Onboarding**: A new step in the authentication flow that collects parent/guardian email addresses for students
2. **Weekly Parent Progress Reports**: Automated weekly emails sent to parents with detailed learning progress reports

## Features

### 1. Parent Email Onboarding

#### Flow Changes

**Previous Flow:**
```
Login / Sign Up → Username Screen → Dashboard
```

**New Flow:**
```
Login / Sign Up → Parent Email Screen → Username Screen → Dashboard
```

#### Key Features

- **Email Validation**: Only valid email addresses are accepted (type="email")
- **Duplicate Prevention**: Parent email must be different from student's login email
- **One-Time Collection**: Parent email screen appears only once after successful login/signup if no parent email is saved
- **Firebase Storage**: Parent email is stored in the Firestore `users` collection under the `parentEmail` field
- **Backward Compatibility**: Existing users without parent emails will see the screen on their next login

#### Validation Rules

- Must be a valid email format
- Cannot be the same as the student's account email
- Required field (no skip option)

### 2. Weekly Parent Progress Reports

#### Report Contents

Each weekly report includes:

- **Activity Summary**
  - Total study sessions
  - Study plans created/completed
  - Total learning time
  - AI Voice Tutor usage
  - AI Voice Tutor conversations
  - Questions asked to AI
  - Public Speaking sessions
  - Public Speaking practice duration
  - Reading Practice sessions
  - Overall platform activity

- **Progress Metrics**
  - Weekly achievements
  - Improvement trends
  - Learning consistency score
  - Daily active days
  - Most used learning feature
  - Areas needing improvement

- **Teacher-Style Comments**
  - Performance trend analysis
  - Personalized suggestions
  - Motivational messages

#### Email Design

The email template features:
- Modern, professional design
- VibeLearn AI branding
- Student name and week information
- Activity summary cards
- Progress charts and metrics
- Achievement badges
- Color-coded consistency indicators
- Professional footer

#### Scheduling

- **Frequency**: Once per week
- **Schedule**: Every Sunday at 9:00 AM
- **Target**: Only students with saved parent emails
- **No Duplicates**: One email per parent per week

## Implementation Details

### Frontend Changes

#### 1. Onboarding Flow Updates

**Files Modified:**
- `src/types/onboarding.ts` - Added `PARENT_EMAIL` step and action
- `src/context/onboardingReducer.ts` - Added handler for `GO_TO_PARENT_EMAIL` action
- `src/App.tsx` - Added `ParentEmailScreen` to StepRenderer

**New Files:**
- `src/components/auth/ParentEmailScreen.tsx` - Parent email collection component

#### 2. Firebase Integration

**Files Modified:**
- `src/types/auth.ts` - Added `parentEmail` field to `FirestoreUser` interface
- `src/services/authService.ts` - Added `saveParentEmail` function and updated `getFirestoreUser`
- `src/context/AuthContext.tsx` - Added `saveParentEmail` handler

#### 3. Authentication Flow

**Files Modified:**
- `src/components/auth/AuthScreen.tsx` - Added parent email check after successful auth
- `src/components/auth/StudentAuthScreen.tsx` - Added parent email check for student path

### Backend Changes

#### 1. Email Service

**New Files:**
- `backend/services/emailService.js` - Nodemailer-based email sending service
- `backend/routes/parentReportRoutes.js` - API endpoints for parent reports

**Files Modified:**
- `backend/package.json` - Added `nodemailer` dependency
- `backend/server.js` - Added parent report routes and scheduling

#### 2. Report Generation

**New Files:**
- `src/services/parentReportService.ts` - Data collection and report generation
- `src/services/parentReportEmailTemplate.ts` - HTML email template generator

#### 3. Scheduling

The weekly report generation is scheduled using `node-cron`:
- **Cron Expression**: `0 9 * * 0` (Every Sunday at 9:00 AM)
- **Endpoint**: `POST /api/parent-reports/generate`
- **Manual Trigger**: Can be triggered manually via API call

## Setup Instructions

### 1. Environment Variables

Add the following environment variables to your `.env` file:

```env
# Email Service Configuration (for Parent Reports)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
EMAIL_FROM=VibeLearn AI <noreply@vibelearn.ai>
```

#### Email Provider Setup

**For Gmail:**
1. Enable 2-factor authentication on your Google account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for mail
3. Use the app password in `EMAIL_PASS`

**For other providers:**
- Update `EMAIL_HOST` and `EMAIL_PORT` according to your provider
- Set `EMAIL_SECURE=true` for port 465, `false` for other ports

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install nodemailer

# Frontend (no new dependencies required)
```

### 3. Database Migration

The `parentEmail` field is added to the Firestore `users` collection. No migration is needed as the field is optional and uses Firestore's flexible schema.

### 4. Start the Backend

```bash
cd backend
npm start
```

The backend will:
- Initialize the email service
- Set up the weekly cron job
- Log: "✅ Parent report scheduling initialized: Weekly reports every Sunday at 9:00 AM"

## API Endpoints

### Generate Parent Reports

**Endpoint:** `POST /api/parent-reports/generate`

**Description:** Manually trigger the generation and sending of weekly parent reports for all students.

**Response:**
```json
{
  "success": true,
  "message": "Parent report generation completed",
  "stats": {
    "total": 10,
    "successful": 8,
    "failed": 2
  },
  "errors": ["Failed to send email to parent@example.com"]
}
```

### Health Check

**Endpoint:** `GET /api/parent-reports/health`

**Description:** Check if the parent report service is operational.

**Response:**
```json
{
  "success": true,
  "service": "Parent Report Service",
  "status": "operational",
  "timestamp": "2026-07-09T00:00:00.000Z"
}
```

## Testing

### 1. Test Parent Email Onboarding

1. Create a new student account or log in with an existing account without parent email
2. Verify the Parent Email screen appears after login
3. Test email validation:
   - Invalid email format → Error message
   - Same as student email → Error message
   - Valid different email → Success
4. Verify the email is saved to Firestore
5. Verify the flow continues to Username screen

### 2. Test Weekly Reports

1. Ensure email service is configured with valid credentials
2. Manually trigger report generation:
   ```bash
   curl -X POST http://localhost:3001/api/parent-reports/generate
   ```
3. Check backend logs for success/failure messages
4. Verify emails are received by parent addresses
5. Check email content and formatting

### 3. Test Scheduling

1. Start the backend server
2. Verify the cron job initialization message appears in logs
3. (Optional) Temporarily modify cron schedule for testing
4. Verify reports are generated at scheduled time

## Security Considerations

1. **Email Privacy**: Parent emails are stored securely in Firebase and never exposed to other users
2. **Data Isolation**: Reports only include the student's own activity data
3. **No Student Emails**: Reports are sent only to parent emails, never to student accounts
4. **Rate Limiting**: Email sending is rate-limited to prevent abuse
5. **Secure SMTP**: Use TLS/SSL for email transmission

## Troubleshooting

### Email Service Not Working

**Problem**: Emails are not being sent

**Solutions:**
1. Check environment variables are set correctly
2. Verify SMTP credentials are valid
3. Check firewall/network settings allow SMTP traffic
4. Review backend logs for specific error messages
5. Test SMTP connection using a tool like Telnet

### Parent Email Screen Not Appearing

**Problem**: Parent email screen doesn't show after login

**Solutions:**
1. Check if user already has `parentEmail` set in Firestore
2. Verify the auth flow is correctly checking for parent email
3. Check browser console for JavaScript errors
4. Ensure the onboarding reducer is handling the action correctly

### Reports Not Generating

**Problem**: Scheduled reports are not being sent

**Solutions:**
1. Verify the backend server is running
2. Check if the cron job initialized successfully
3. Review backend logs for cron job execution
4. Manually trigger the endpoint to test report generation
5. Check if students have parent emails saved

## File Structure

```
vibelearn-ai/
├── src/
│   ├── components/
│   │   └── auth/
│   │       └── ParentEmailScreen.tsx          # Parent email collection UI
│   ├── context/
│   │   ├── AuthContext.tsx                    # Updated with saveParentEmail
│   │   └── onboardingReducer.ts               # Updated with PARENT_EMAIL step
│   ├── services/
│   │   ├── authService.ts                     # Updated with saveParentEmail
│   │   ├── parentReportService.ts             # Report data collection
│   │   └── parentReportEmailTemplate.ts       # Email template generator
│   ├── types/
│   │   ├── auth.ts                            # Updated with parentEmail field
│   │   └── onboarding.ts                      # Updated with PARENT_EMAIL step
│   └── App.tsx                                # Updated StepRenderer
└── backend/
    ├── routes/
    │   └── parentReportRoutes.js               # API endpoints
    ├── services/
    │   └── emailService.js                     # Email sending service
    ├── package.json                            # Updated with nodemailer
    ├── server.js                               # Updated with parent report routes
    └── .env.example                            # Updated with email config
```

## Future Enhancements

Potential improvements for future versions:

1. **Customizable Schedule**: Allow parents to choose report frequency (daily, weekly, monthly)
2. **Multiple Parents**: Support multiple parent/guardian emails per student
3. **Report Customization**: Allow parents to choose which metrics to include
4. **Email Preferences**: Opt-out mechanism for parents
5. **Report History**: Store and view past reports in the dashboard
6. **Comparison Reports**: Week-over-week progress comparisons
7. **Multi-language Support**: Send reports in parent's preferred language
8. **Attachment Options**: PDF or CSV export options
9. **Real-time Alerts**: Immediate notifications for significant achievements
10. **Parent Portal**: Dedicated portal for parents to view detailed analytics

## Support

For issues or questions regarding the Parent Email and Weekly Reports feature:

1. Check this documentation first
2. Review backend logs for error messages
3. Verify environment variables are configured correctly
4. Test email service independently
5. Contact the development team with specific error details

## License

This feature is part of the VibeLearn AI platform and follows the same license terms.
