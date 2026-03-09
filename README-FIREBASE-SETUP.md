# Firebase Setup Instructions for UniVote

## Overview
Your university voting system has been updated to store votes in Firebase Firestore. Follow these steps to configure Firebase.

## Step 1: Create a Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project" and follow the prompts
3. Give your project a name (e.g., "univote-voting")
4. Disable Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Firestore Database
1. In your Firebase console, click "Build" in the left sidebar
2. Click "Firestore Database"
3. Click "Create database"
4. Choose a location closest to your users
5. Start in "Test mode" (allows read/write for 30 days)
6. Click "Done"

## Step 3: Get Your Firebase Config
1. In your Firebase console, click the gear icon (⚙️) next to "Project Overview"
2. Click "Project settings"
3. Scroll down to "Your apps" section
4. Click the `</>` icon (Web app)
5. Register app with nickname "UniVote"
6. Click "Register app"
7. Copy the `firebaseConfig` object values

## Step 4: Update js/firebase-config.js
Open `js/firebase-config.js` and replace the placeholder values:

```
javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",           // e.g., "AIzaSy..."
    authDomain: "YOUR_PROJECT.firebaseapp.com",  // e.g., "univote-voting.firebaseapp.com"
    projectId: "YOUR_PROJECT_ID",     // e.g., "univote-voting"
    storageBucket: "YOUR_PROJECT.appspot.com",    // e.g., "univote-voting.appspot.com"
    messagingSenderId: "YOUR_SENDER_ID",          // e.g., "123456789"
    appId: "YOUR_APP_ID"              // e.g., "1:123456789:web:abc123..."
};
```

## Step 5: Test the Application
1. Open `index.html` in a browser
2. Login as voter (use password: voter123)
3. Cast a vote
4. Login as admin (email: admin@ice.edu, password: admin2026)
5. Verify votes appear in the admin dashboard

## Features Implemented
- ✅ Votes stored in Firebase Firestore
- ✅ Admin can view all votes
- ✅ Only admin can access results
- ✅ Duplicate voting prevented by email
- ✅ Fallback to localStorage if Firebase not configured

## Security Rules (Optional - for Production)
In Firestore > Rules, consider:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Anyone can read/write votes for now (test mode)
    // In production, restrict to admin only
    match /votes/{vote} {
      allow read, write: if true;
    }
  }
}
```

## Troubleshooting
- If votes don't save, check browser console for errors
- Ensure Firestore database is created
- Verify the firebaseConfig values are correct
