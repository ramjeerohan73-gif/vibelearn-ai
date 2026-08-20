# Premium Access & AI Voice Tutor Usage Limits Documentation

## Overview

This document describes the production-ready Premium vs Free access system for the AI Voice Tutor. The system uses Firebase Firestore to manage premium users and track daily usage limits.

## Firestore Collections

### 1. Premium Users Collection
**Collection Name:** `premiumUsers`

**Document Structure:**
```javascript
{
  email: "user@example.com",  // Lowercase email address
  role: "premium",            // Role identifier
  active: true,               // Active status (can be set to false to revoke access)
  createdAt: "2024-01-15T10:30:00.000Z",  // ISO timestamp
  updatedAt: "2024-01-15T10:30:00.000Z"   // ISO timestamp
}
```

**Purpose:** Stores premium user information for unlimited AI Voice Tutor access.

### 2. Voice Tutor Usage Collection
**Collection Name:** `voiceTutorUsage`

**Document Structure:**
```javascript
{
  date: "2024-01-15",           // YYYY-MM-DD format
  requestCount: 25,             // Number of AI requests made today
  lastUpdated: 1705318200000     // Unix timestamp
}
```

**Document ID:** User's unique identifier (UID or student ID)

**Purpose:** Tracks daily AI request counts for free users.

## How to Add a Premium User

### Method 1: Using the Provided Script

Run the script to add a premium user to Firestore:

```bash
cd backend
node scripts/addFirestorePremiumUser.js
```

This script adds the email `kdr_305314@akesp.net` as a premium user.

### Method 2: Manual Firestore Addition

1. Go to Firebase Console → Firestore Database
2. Navigate to `premiumUsers` collection
3. Click "Add Document"
4. Enter the following fields:
   - **email:** `user@example.com` (lowercase)
   - **role:** `premium`
   - **active:** `true`
   - **createdAt:** Current timestamp
   - **updatedAt:** Current timestamp
5. Click "Save"

## How to Remove Premium Access

### Method 1: Update Active Status

1. Go to Firebase Console → Firestore Database
2. Navigate to `premiumUsers` collection
3. Find the user document by email
4. Update the `active` field to `false`
5. Click "Save"

### Method 2: Delete the Document

1. Go to Firebase Console → Firestore Database
2. Navigate to `premiumUsers` collection
3. Find the user document by email
4. Click the delete button
5. Confirm deletion

## How to Change Daily Request Limit

The daily request limit is defined in `backend/services/premiumService.js`:

```javascript
const DAILY_REQUEST_LIMIT = 50;
```

To change the limit:

1. Open `backend/services/premiumService.js`
2. Modify the `DAILY_REQUEST_LIMIT` constant
3. Save the file
4. Restart the backend server

## Files Modified

### Backend Files

1. **backend/package.json**
   - Added `firebase-admin` dependency

2. **backend/config/firebaseAdmin.js** (NEW)
   - Firebase Admin SDK initialization
   - Firestore and Auth getters

3. **backend/services/premiumService.js** (NEW)
   - Premium user checking logic
   - Daily usage tracking
   - Request allowance verification

4. **backend/middleware/premiumCheck.js** (NEW)
   - Middleware to check premium status before AI requests
   - Usage incrementation after successful requests

5. **backend/routes/voiceTutorRoutes.js**
   - Added `checkPremiumAndUsage` middleware to AI request endpoints

6. **backend/controllers/voiceTutorController.js**
   - Added usage incrementation after successful AI requests

7. **backend/scripts/addFirestorePremiumUser.js** (NEW)
   - Script to add premium users to Firestore

### Frontend Files

1. **public/vibelearn_voice_page11.html**
   - Updated error handling to display daily limit reached message
   - Added check for `DAILY_LIMIT_REACHED` error code

## How the Daily Limit Reset Works

The daily limit reset is automatic and handled in `backend/services/premiumService.js`:

1. **Date Comparison:** When checking user usage, the system compares the stored date with today's date (YYYY-MM-DD format).

2. **Automatic Reset:** If the stored date is different from today's date:
   - The `requestCount` is reset to 0
   - The stored date is updated to today's date
   - The `lastUpdated` timestamp is updated

3. **Timezone Handling:** The system uses the server's local timezone for date calculations. All users share the same timezone for daily limits.

## Firebase Security Rules

Add these security rules to your Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Premium users collection
    match /premiumUsers/{userId} {
      allow read: if true;  // Allow reads for premium checking
      allow write: if false;  // Restrict writes (admin only via SDK)
    }
    
    // Voice tutor usage collection
    match /voiceTutorUsage/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if false;  // Restrict writes (backend only via SDK)
    }
  }
}
```

## Environment Variables Required

Add these to your `.env` file:

```env
# Firebase Admin SDK Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

To get these values:

1. Go to Firebase Console → Project Settings → Service Accounts
2. Click "Generate New Private Key"
3. Save the JSON file
4. Extract the values from the JSON file:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY` (replace `\n` with `\\n` in .env file)

## Testing

### Test Premium User Flow

1. Add your email to `premiumUsers` collection
2. Start the backend server
3. Use the AI Voice Tutor
4. Verify that requests are processed without limits

### Test Free User Flow with Limits

1. Ensure your email is NOT in `premiumUsers` collection
2. Start the backend server
3. Make 50 AI requests
4. On the 51st request, verify you receive the limit reached message
5. Wait until the next day or manually update the date in Firestore
6. Verify requests are allowed again

## Error Messages

### Daily Limit Reached

When a free user reaches their daily limit, they will see:

```
"You have reached your daily limit of 50 AI requests. Please try again tomorrow or upgrade to Premium for unlimited access."
```

### Backend Unavailable

If Firebase is not configured:

```
"Backend unavailable. Start the VibLearn backend on localhost:3001, then tap again."
```

## Architecture Summary

1. **Request Flow:**
   - User makes AI request → Middleware checks premium status → If premium: allow → If free: check daily limit → If under limit: allow and increment → If over limit: reject with error

2. **Security:**
   - Premium checks happen on the backend using Firebase Admin SDK
   - Cannot be bypassed via frontend manipulation
   - Usage tracking is stored in Firestore, not localStorage

3. **Performance:**
   - Premium status is cached per request
   - Firestore reads are efficient with indexed queries
   - Usage increments happen only after successful AI requests

## Support

For issues or questions:
1. Check Firebase Admin SDK configuration
2. Verify Firestore security rules
3. Check backend logs for detailed error messages
4. Ensure environment variables are set correctly
