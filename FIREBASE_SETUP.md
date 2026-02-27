# Firebase Setup Guide for xchange

## Firestore Security Rules

Add these rules to your Firebase Firestore to secure the database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection
    match /users/{userId} {
      allow read: if true; // Anyone can read user profiles
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Requirements collection
    match /requirements/{reqId} {
      allow read: if true; // Anyone can read requirements
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.auth.uid in resource.data.interestedUsers);
    }
    
    // Agreements collection
    match /agreements/{agreementId} {
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.requesterId || 
         request.auth.uid == resource.data.providerId);
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (request.auth.uid == resource.data.requesterId || 
         request.auth.uid == resource.data.providerId);
    }
    
    // Connections collection
    match /connections/{connectionId} {
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.userId1 || 
         request.auth.uid == resource.data.userId2);
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (request.auth.uid == resource.data.userId1 || 
         request.auth.uid == resource.data.userId2);
    }
    
    // Skill Proofs collection
    match /skillProofs/{proofId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }

    // Logs collections
    match /xp_logs/{id} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    match /reputation_logs/{id} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    match /portfolio_logs/{id} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

## Storage Security Rules

Add these rules to Firebase Storage:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /demos/{agreementId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /proofs/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Required Firebase Services

Make sure you have enabled these in your Firebase console:

1. ✅ **Authentication**
   - Enable Google Sign-In provider
   - Add authorized domains (localhost, your production domain)

2. ✅ **Firestore Database**
   - Create database in production mode
   - Apply the security rules above

3. ✅ **Storage**
   - Enable Firebase Storage
   - Apply the storage rules above

4. ✅ **Analytics** (Optional)
   - Already configured in firebase.js

## Indexes Required

Firestore will prompt you to create indexes when needed. The most common ones:

### Requirements Collection
- Composite index: `status` (Ascending) + `createdAt` (Descending)
- Composite index: `status` (Ascending) + `college` (Ascending) + `createdAt` (Descending)

### Connections Collection
- Composite index: `userId1` (Ascending) + `status` (Ascending)
- Composite index: `userId2` (Ascending) + `status` (Ascending)

## Initial Test Data

To test the application, you can manually add some data through the Firebase console or use the app to:

1. Complete your profile (college, department, skills)
2. Enable networking mode
3. Post a requirement
4. Have another test user do the same

## Environment Setup

The Firebase config is already in `src/firebase.js`. No .env file needed for this setup.

## Deployment Checklist

Before deploying:
- [ ] Update Firestore rules in Firebase Console
- [ ] Update Storage rules in Firebase Console
- [ ] Add production domain to Firebase Auth authorized domains
- [ ] Test all features in production mode
- [ ] Monitor Firestore usage to stay within free tier limits

---

## Features Implemented

✅ **Authentication**
- Google Sign-In with college email verification
- Auto profile creation on first login

✅ **User Profiles**
- Editable profile with college, department, year
- Skill tags (add/remove)
- Skill proof uploads (PDF, images, links)
- Trust score tracking
- Networking mode toggle
- Social links

✅ **Requirements**
- Multi-step posting flow
- Skill tagging
- Soft copy / Hard copy selection
- Reward types (Treat, Money, Mutual)
- Deadline selection
- Real-time listing

✅ **Smart Matching**
- Skill-based matching algorithm
- College proximity bonus
- Match percentage display

✅ **Demo-First Workflow**
- Anonymous chat initiation
- File upload to Firebase Storage
- Demo submission tracking
- Time-lock agreements

✅ **Networking**
- View users with networking enabled
- Send connection requests
- Search by skills/college
- Connection status tracking

✅ **Analytics**
- Real skill demand heatmap
- Reward economy breakdown
- Active user statistics
- Network size metrics

All features are connected to Firebase and fully functional!
