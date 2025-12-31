# Firebase User Data - Complete Setup Guide

## What Was Fixed

### 1. Profile Now Shows ALL Firebase Data
Previously, the profile page only showed minimal Firebase Auth data (email only). Now it displays:
- ✅ Email (from Firebase Auth)
- ✅ Display Name (from Firebase Auth or Firestore)
- ✅ Phone Number (from Firebase Auth or Firestore)
- ✅ Profile Picture (from Firebase Auth photoURL or Firestore)
- ✅ Address fields (from Firestore: street, city, state, zip, country)
- ✅ Personal info (from Firestore: birthdate, gender, marital_status)
- ✅ All user metadata (creation time, last sign-in, etc.)

### 2. Always Redirects to Profile Page
Fixed redirect logic - now ALWAYS goes to `/profile` after login (ignores church/events redirects).

### 3. Loads Data from Multiple Sources
The login now tries to load user data from:
1. **Backend API** (:9999) - Full user profile if available
2. **Firebase Auth** - Email, displayName, photoURL, phoneNumber, uid
3. **Firestore** - Additional user data stored in `users/{uid}` document

## Setting Up Complete User Profile

### Option A: Create User Document in Firestore (Recommended)

To see ALL fields on the profile page, create a user document in Firestore:

1. **Go to Firebase Console**
   - https://console.firebase.google.com
   - Select project: **igletechv1**
   - Navigate to: **Firestore Database**

2. **Create Users Collection** (if it doesn't exist)
   - Click "Start collection"
   - Collection ID: `users`

3. **Add User Document**
   - Document ID: Use the Firebase Auth UID (from Authentication tab)
     - Example: `abc123xyz456` (the uid of test@iglesia.com)
   - Fields:

```javascript
// Document: users/{firebase_auth_uid}
{
  "email": "test@iglesia.com",
  "first_name": "John",
  "last_name": "Doe",
  "nombre": "John Doe",
  "cellphone": "5551234567",
  "phoneNumber": "+15551234567",
  "birthdate": "1990-01-15",
  "gender": "masculino",
  "marital_status": "soltero",
  
  // Nested profile object
  "profile": {
    "picture": "https://example.com/photo.jpg",
    "birthdate": "1990-01-15",
    "gender": "masculino",
    "marital_status": "soltero",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA"
  },
  
  // Nested address object (alternative format)
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA"
  },
  
  // Summary counts
  "summary": {
    "categories": 5,
    "processes": 3,
    "directories": 10,
    "levels": 2,
    "donations": 8,
    "groups": 4,
    "events": 15,
    "tickets": 0,
    "commitments": 2,
    "disciples": 0
  }
}
```

### Option B: Use Firebase Auth Profile Only (Basic)

If you don't want to set up Firestore, the app will use Firebase Auth fields:

1. **Update Firebase Auth User Profile**
   - Firebase Console → Authentication → Users
   - Click on user email
   - Edit:
     - Display name: "John Doe"
     - Photo URL: "https://example.com/photo.jpg"

This will show:
- Name: John Doe
- Email: test@iglesia.com
- Photo: (if URL provided)
- Other fields will be empty

## What Gets Displayed on Profile Page

The profile page now shows (in order of priority):

| Field | Source Priority |
|-------|----------------|
| Email | Firebase Auth → Firestore |
| Name | Firestore `nombre` → Firebase Auth `displayName` → email prefix |
| First Name | Firestore `first_name` → Firebase Auth displayName split |
| Last Name | Firestore `last_name` → Firebase Auth displayName split |
| Phone | Firestore `cellphone` or `phoneNumber` → Firebase Auth phoneNumber |
| Photo | Firestore `profile.picture` → Firebase Auth `photoURL` |
| Address | Firestore `profile.street` or `address.street` |
| City | Firestore `profile.city` or `address.city` |
| State | Firestore `profile.state` or `address.state` |
| Zip Code | Firestore `profile.zip_code` or `address.zip_code` |
| Country | Firestore `profile.country` or `address.country` |
| Birthdate | Firestore `profile.birthdate` or `birthdate` |
| Gender | Firestore `profile.gender` or `gender` |
| Marital Status | Firestore `profile.marital_status` or `marital_status` |
| Summary Counts | Firestore `summary.*` (defaults to 0) |

## Testing the Complete Flow

### 1. Create Firebase Auth User
```
Email: test@iglesia.com
Password: Test123456
```

### 2. (Optional) Create Firestore User Document
See Option A above - copy the uid from Firebase Auth and create document in `users/{uid}`

### 3. Login to the App
```bash
npm start
```
- Open http://localhost:4200 (or :8100)
- Go to login page
- Enter: test@iglesia.com / Test123456
- Click "Ingresar"

### 4. Expected Results

**Console logs:**
```
✅ Firebase authentication successful: test@iglesia.com
📝 Loaded user data from Firestore: {...}  (if Firestore doc exists)
  OR
ℹ️ No Firestore user document found, using Firebase Auth data only
✅ Created complete user from Firebase Auth + Firestore: test@iglesia.com
User data: {full JSON object}
✅ Login successful, redirecting to: /profile
```

**Navigation:**
- Redirects to `/profile` (NOT `/church/10`)

**Profile Page Shows:**
- Name, email, phone (if provided)
- Profile photo (if provided)
- Address fields (if in Firestore)
- Personal info (if in Firestore)
- Summary tabs (if counts > 0 in Firestore)

## Quick Firestore Setup (Copy-Paste)

### Step 1: Get User UID
1. Firebase Console → Authentication → Users
2. Click on `test@iglesia.com`
3. Copy the "User UID" (e.g., `KpXz2YvW9hf4`)

### Step 2: Create Document
1. Firebase Console → Firestore Database
2. Click "Start collection" → Collection ID: `users`
3. Document ID: Paste the UID from Step 1
4. Add fields manually or use this JSON:

**Minimal setup (shows basic info):**
```json
{
  "nombre": "John Doe",
  "first_name": "John",
  "last_name": "Doe",
  "cellphone": "5551234567"
}
```

**Full setup (shows everything):**
```json
{
  "nombre": "John Doe",
  "first_name": "John",
  "last_name": "Doe",
  "cellphone": "5551234567",
  "profile": {
    "picture": "",
    "birthdate": "1990-01-15",
    "gender": "masculino",
    "marital_status": "soltero",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA"
  },
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA"
  },
  "summary": {
    "categories": 5,
    "processes": 3,
    "groups": 4,
    "events": 15
  }
}
```

### Step 3: Save and Test
- Click "Save"
- Login to app
- Profile should now show all fields!

## Troubleshooting

### Profile shows only email, nothing else
**Solutions:**
1. Check if Firestore document exists: Firebase Console → Firestore → users/{uid}
2. Check browser console for: "📝 Loaded user data from Firestore" or "ℹ️ No Firestore user document found"
3. If no Firestore doc, create one (see above)
4. Verify document ID matches Firebase Auth UID exactly

### Still redirects to /church/10 instead of /profile
**Solution:** Clear browser cache and localStorage:
```javascript
// In browser console (F12):
localStorage.clear();
location.reload();
```
Then login again.

### Profile page shows loading spinner forever
**Solution:** Check console for errors. The profile page might be waiting for backend API. After ~5 seconds it should timeout and show Firebase data.

### Fields show as empty even with Firestore data
**Solution:** Check field names match exactly:
- Firestore uses snake_case: `first_name`, `last_name`, `zip_code`
- Nested objects: `profile.picture`, `address.street`

## Database Structure Reference

**Firebase Auth** (Authentication → Users):
```
User UID: abc123xyz
  - email: test@iglesia.com
  - displayName: John Doe (optional)
  - photoURL: https://... (optional)
  - phoneNumber: +1555... (optional)
  - emailVerified: true/false
  - metadata:
      - creationTime
      - lastSignInTime
```

**Firestore** (Firestore Database → users collection):
```
users/
  └─ abc123xyz/  (document ID = Firebase Auth UID)
       ├─ nombre: "John Doe"
       ├─ first_name: "John"
       ├─ last_name: "Doe"
       ├─ email: "test@iglesia.com"
       ├─ cellphone: "5551234567"
       ├─ profile/
       │    ├─ picture: "https://..."
       │    ├─ birthdate: "1990-01-15"
       │    ├─ gender: "masculino"
       │    ├─ marital_status: "soltero"
       │    ├─ street: "123 Main St"
       │    ├─ city: "New York"
       │    ├─ state: "NY"
       │    ├─ zip_code: "10001"
       │    └─ country: "USA"
       └─ summary/
            ├─ categories: 5
            ├─ processes: 3
            ├─ groups: 4
            └─ events: 15
```

---

**All fields now load from Firebase! Profile page displays complete user data from Firebase Auth + Firestore.** ✅
