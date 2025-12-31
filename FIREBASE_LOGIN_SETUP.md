# Firebase Login Setup & Testing Guide

## Overview
The app uses Firebase Authentication (igletechv1 project) with email/password login. The `auth/invalid-credential` error occurs when:
1. The user doesn't exist in Firebase
2. The password is incorrect
3. Firebase credentials aren't configured correctly

## Changes Made

### 1. Enhanced Login Flow (`src/app/pages/users/login/login.page.ts`)
- ✅ Added `ToastController` and `AlertController` for user feedback
- ✅ Shows visual toast notifications on login success/failure
- ✅ Better error handling with Spanish error messages
- ✅ Proper async/await flow to ensure navigation happens after authentication
- ✅ Logs at each stage for debugging

**Key methods:**
- `signInWithEmailPassword()`: Firebase authentication with toast feedback
- `finishAppLogin()`: Bridges to backend (graceful failure if :9999 is down)
- `onLogin()`: Navigation to profile with toast confirmation
- `showToast()`: Helper to display success/error notifications

### 2. Firebase Configuration
**Project:** igletechv1 (already configured in `src/environments/environment.ts`)
```typescript
firebase: {
  apiKey: 'AIzaSyCY_XOuio1JgIW6EmUhmP7SCbUj8fXQJw0',
  authDomain: 'igletechv1.firebaseapp.com',
  projectId: 'igletechv1',
  storageBucket: 'igletechv1.firebasestorage.app',
  messagingSenderId: '656473490321',
  appId: '1:656473490321:web:0ed1496532e9c6be8ad030',
  measurementId: 'G-F6BKQ4VWQJ'
}
```

## Step 1: Create Firebase Test User

### Option A: Via Firebase Console (Recommended)
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project: **igletechv1**
3. Navigate to: **Authentication** → **Users** tab
4. Click **Add user** button
5. Enter:
   - **Email:** `test@iglesia.com`
   - **Password:** `Test123456` (min 6 characters)
6. Click **Add user**

### Option B: Via App (Requires Auth Enable)
The app can create users if you enable sign-up in Firebase Console:
1. Firebase Console → Authentication → Sign-in method → Email/Password
2. Enable **Email/password** toggle
3. Users can register via app

## Step 2: Create Backend User (if backend :9999 is available)

The profile page displays data from the backend API at `http://localhost:9999/api/iglesiaTechApp/users/getUser/{idUser}`

**What the profile page needs:**
```typescript
{
  user: {
    idUser: 1,
    nombre: "John Doe",
    email: "test@iglesia.com",
    cellphone: "5551234567",
    first_name: "John",
    last_name: "Doe",
    profile: {
      picture: "https://...",
      birthdate: "1990-01-15",
      gender: "masculino",
      marital_status: "soltero",
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip_code: "10001",
      country: "USA"
    },
    summary: {
      categories: 5,
      processes: 3,
      directories: 10,
      levels: 2,
      donations: 8,
      groups: 4,
      events: 15,
      tickets: 0,
      commitments: 2,
      disciples: 0
    }
  }
}
```

**Note:** If backend :9999 is down, Firebase login will still work but display minimal user data.

## Step 3: Test the Login Flow

### Test Scenario 1: Valid Credentials (Happy Path)
1. Start the dev server: `npm start` or `ionic serve`
2. Open app at `http://localhost:8100`
3. Navigate to login page
4. Enter:
   - Email: `test@iglesia.com`
   - Password: `Test123456`
5. Click **Ingresar** button

**Expected behavior:**
- Toast appears: "✅ Iniciando sesión..." (2 seconds)
- Toast appears: "✅ Backend login successful..." (or warning if backend down)
- Toast appears: "✅ Sesión iniciada correctamente" (2 seconds)
- Browser navigates to `/profile` page
- **Console logs:**
  ```
  ✅ Firebase authentication successful: test@iglesia.com
  ✅ Backend login successful, user: John Doe
  ✅ Login successful, redirecting to: /profile
  ```
- Profile page displays user data (name, email, phone, address, etc.)

### Test Scenario 2: Invalid Credentials (Error Path)
1. Enter wrong email/password combination
2. Click **Ingresar**

**Expected behavior:**
- Toast appears: "❌ Correo o contraseña incorrectos." (4 seconds)
- Page stays on login
- **Console log:**
  ```
  ❌ Firebase login failed FirebaseError: Firebase: Error (auth/invalid-credential)
  ```

### Test Scenario 3: Network Error
1. Disconnect internet
2. Try to login

**Expected behavior:**
- Toast appears: "❌ Sin conexión. Verifica tu internet e inténtalo de nuevo." (4 seconds)
- **Console log shows network error**

## Troubleshooting

### Issue: "auth/invalid-credential" error
**Solution:** Verify user exists in Firebase Console:
1. Firebase Console → igletechv1 → Authentication → Users
2. Check if `test@iglesia.com` is listed
3. If not, create user (see Step 1)

### Issue: Profile page shows loading spinner forever
**Possible causes:**
1. **Backend :9999 is down** → App waits for user data from backend
   - **Solution:** Start backend service or check logs at `http://localhost:9999`
   - The app will continue with Firebase session only if backend fails
2. **User doesn't have backend record** → Profile page can't fetch user details
   - **Solution:** Create user in backend database (see Step 2)

### Issue: Profile page is blank/empty
**Solutions:**
1. Check browser DevTools → Console for errors
2. Verify `localStorage` has user data:
   ```javascript
   // In browser console:
   JSON.parse(localStorage.getItem('e2outlook-events-app-settings')).user
   ```
3. Check that backend returns proper user structure with `profile`, `summary` objects

### Issue: Toast notifications not showing
**Solution:** Verify IonicModule is imported in LoginPageModule (it is by default)

## Development Notes

- **Frontend server:** `http://localhost:8100` (Ionic dev server)
- **Backend API:** `http://localhost:9999/api/iglesiaTechApp` (optional, graceful failure if down)
- **Firebase:** Cloud-based, always available (if internet connected)
- **Storage:** User data stored in browser localStorage (can be cleared in DevTools → Application)

## Production Deployment

When deploying to production:
1. Ensure Firebase project is set up in production mode
2. Update `environment.prod.ts` with production Firebase credentials if different
3. Enable appropriate Firebase rules for user authentication
4. Ensure backend API endpoints are configured for production

## Useful Commands

```bash
# Clear browser storage (if stuck in login loop)
localStorage.clear()

# View stored user data
JSON.parse(localStorage.getItem('e2outlook-events-app-settings'))

# Check Firebase auth state
firebase.auth().currentUser

# Logout (will clear user from storage)
# Click menu → Logout in profile page or use console:
# localStorage.removeItem('e2outlook-events-app-settings')
```

---

**Last Updated:** December 2025
**Firebase Project:** igletechv1
**Status:** ✅ Login flow enhanced with toast notifications and error handling
