# 🚀 Quick Start Guide

## Step 1: Firebase Setup (First Time Only)

### 1.1 Apply Firestore Rules
Go to [Firebase Console](https://console.firebase.google.com) → Your Project → Firestore Database → Rules

Copy the rules from `FIREBASE_SETUP.md` and publish them.

### 1.2 Apply Storage Rules
Go to Storage → Rules

Copy the storage rules from `FIREBASE_SETUP.md` and publish them.

### 1.3 Enable Google Sign-In
Go to Authentication → Sign-in method → Google → Enable

Done! ✅

---

## Step 2: Start the App

```bash
npm run dev
```

Open http://localhost:5173

---

## Step 3: First Login

1. Click "Sign in with Student Email"
2. Choose your Google account
3. **Important**: The app auto-creates your profile!

---

## Step 4: Complete Your Profile

### Click on "Profile" in the sidebar

1. Click **"Edit Profile"**
2. Fill in:
   - College name
   - Department
   - Year
   - Bio (optional)
3. **Add Skills**:
   - Type a skill (e.g., "React")
   - Press **Enter**
   - Repeat for more skills
4. Click **"Save Changes"**

### Enable Networking (Optional)
Toggle **"Networking Mode"** ON to appear in the Network tab for other users.

---

## Step 5: Post Your First Requirement

### Click on "Post" in the sidebar

**Step 1: Details**
1. Title: "Need help with React Dashboard"
2. Description: Explain what you need
3. Add Skills:
   - Type "React" → Press Enter
   - Type "UI/UX" → Press Enter
4. Choose Work Type:
   - **Soft Copy** = Digital file
   - **Hard Copy** = Physical handoff (same college)
5. Click **"Continue to Rewards"**

**Step 2: Rewards**
1. Choose reward type:
   - **Treat** = Food/Coffee
   - **Money** = Cash payment
   - **Mutual** = Exchange work
2. Enter reward (e.g., "Starbucks Coffee" or "₹500")
3. Select deadline date and time
4. Click **"Confirm & Post"**

Success! 🎉 Your requirement is now live!

---

## Step 6: Browse the Feed

### Click on "Feed" in the sidebar

- See all posted requirements
- Notice the **match percentage** on each card
- Use the search bar to filter

### Try the Demo Workflow:
1. Click **"View & Send Demo"** on any requirement
2. **Type a message** in the chat
3. **Upload a demo file** (any PDF or image)
4. Click **"Submit Demo"**
5. See it progress through the workflow!

---

## Step 7: Connect with Peers

### Click on "Network" in the sidebar

1. Browse students with networking enabled
2. Use search to filter by skills/college
3. Click **"Connect"** to send a request
4. Button changes to **"Pending"**
5. Once accepted (manual for now), shows **"Connected"**

---

## Step 8: Add Skill Proofs

### Go to Profile → Click "Add Proof"

1. Title: "My React Portfolio"
2. Type: Choose from PDF/GitHub/Link/Image
3. Upload file OR paste URL
4. Click **"Add Proof"**

These appear as cards in your profile!

---

## Step 9: View Analytics

### Click on "Campus Insights"

See live data:
- Top skills in demand
- Reward type breakdown
- Active user count
- Network statistics

Charts update with real Firestore data!

---

## 🎯 Quick Actions Reference

| Action | Location | Button |
|--------|----------|--------|
| Edit Profile | Profile | "Edit Profile" |
| Add Skills | Profile (Edit mode) | Type & press Enter |
| Post Requirement | Post | Multi-step form |
| Search Feed | Feed | Search bar at top |
| Send Demo | Feed → Card | "View & Send Demo" |
| Upload File | Demo Modal | File input → "Submit Demo" |
| Connect | Network → Card | "Connect" |
| Add Proof | Profile | "Add Proof" |
| Toggle Networking | Profile | Switch toggle |
| Logout | Sidebar (bottom) | "Sign Out" |

---

## 📱 Mobile Usage

On mobile (< 768px width):
- Sidebar becomes **bottom navigation**
- Shows icons only
- Swipe up to access pages

---

## 🐛 Troubleshooting

### "No requirements found"
→ Post your first requirement! Or wait for others to post.

### "No users in Network"
→ Enable Networking Mode in your profile first.

### Firebase errors
→ Check that Firestore rules are applied correctly.

### Upload not working
→ Verify Storage rules are set up.

### Match percentage is 0%
→ Add skills to your profile that match the requirement.

---

## 💡 Pro Tips

1. **Complete your profile first** → Better matches
2. **Add 5+ skills** → Appear in more searches  
3. **Upload skill proofs** → Build trust faster
4. **Enable networking** → Get discovered
5. **Use treats for small tasks** → Faster responses
6. **Search is instant** → Filter as you type

---

## 🔥 Demo Scenario (2 Users)

### User A (You):
1. Post requirement: "React Dashboard"
2. Skills: React, UI/UX
3. Reward: ₹500
4. Deadline: Tomorrow

### User B (Friend):
1. Profile has "React" skill
2. Sees your requirement in Feed
3. 85% match score
4. Clicks "View & Send Demo"
5. Uploads portfolio screenshot
6. You approve → Time-lock starts!

---

## 🎉 You're All Set!

The platform is **fully functional**. Every button works. Every feature is connected to Firebase.

**Enjoy building your student network!** 🚀
