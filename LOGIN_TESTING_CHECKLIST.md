# Firebase Login - Quick Testing Checklist

## ✅ Code Changes Completed

- [x] Added `ToastController` and `AlertController` to login component
- [x] Implemented toast notifications for login success/failure feedback
- [x] Enhanced error mapping with Spanish error messages
- [x] Fixed async/await flow to ensure navigation happens after auth completes
- [x] Added comprehensive console logging at each stage
- [x] Profile page already configured to display user details from settings
- [x] User data persisted via `UserService.setUser()` → `AppSettingsService`

## 📋 Pre-Testing Checklist

Before testing the login flow:

### 1. Firebase Console Setup
- [ ] Go to https://console.firebase.google.com
- [ ] Select project: **igletechv1**
- [ ] Navigate to: **Authentication** → **Users** tab
- [ ] Create test user with:
  - **Email:** `test@iglesia.com`
  - **Password:** `Test123456`

### 2. Optional: Backend Setup (for full profile data)
If you want to see complete profile info on the profile page:
- [ ] Start backend API server at `http://localhost:9999`
- [ ] Create corresponding user in backend database
- [ ] Ensure user has profile with: name, email, phone, address, etc.

### 3. Start Development Server
```bash
npm install  # if dependencies missing
npm start    # or: ionic serve
```
- [ ] App runs at `http://localhost:8100`
- [ ] No build errors in terminal

## 🧪 Test Scenarios

### Scenario 1: Valid Login
**Input:** 
- Email: `test@iglesia.com`
- Password: `Test123456`

**Expected Output:**
- [ ] Toast: "✅ Iniciando sesión..." appears for 2 seconds
- [ ] Toast: "✅ Sesión iniciada correctamente" appears for 2 seconds
- [ ] Redirects to `/profile` page
- [ ] Profile displays user name, email, phone, address
- [ ] Console shows:
  ```
  ✅ Firebase authentication successful: test@iglesia.com
  ✅ Backend login successful, user: [name]
  ✅ Login successful, redirecting to: /profile
  ```

**If Backend (:9999) is Down:**
- [ ] Still shows success toast
- [ ] Still navigates to profile
- [ ] Console shows: `⚠️ App login bridge failed (backend :9999 may be down)...`
- [ ] Profile shows minimal data but doesn't break

---

### Scenario 2: Invalid Credentials
**Input:**
- Email: `test@iglesia.com`
- Password: `wrongpassword`

**Expected Output:**
- [ ] Toast: "❌ Correo o contraseña incorrectos." appears for 4 seconds
- [ ] Stays on login page
- [ ] Form is still active (can retry)
- [ ] Console shows: `❌ Firebase login failed...auth/invalid-credential`

---

### Scenario 3: Non-existent Email
**Input:**
- Email: `nonexistent@iglesia.com`
- Password: `Test123456`

**Expected Output:**
- [ ] Toast: "❌ Correo o contraseña incorrectos." (Firebase doesn't distinguish)
- [ ] Stays on login page
- [ ] Console shows: `❌ Firebase login failed...auth/invalid-credential`

---

### Scenario 4: Network Offline
**Setup:** Disconnect internet

**Input:**
- Any credentials

**Expected Output:**
- [ ] Toast: "❌ Sin conexión. Verifica tu internet e inténtalo de nuevo."
- [ ] Stays on login page
- [ ] Console shows network error

---

### Scenario 5: Empty Form
**Input:** Leave email/password empty

**Expected Output:**
- [ ] Submit button disabled
- [ ] Form fields highlighted with errors
- [ ] No API call made
- [ ] No toast shown

---

## 🔍 Debugging Tips

### View Stored User Data
```javascript
// Open browser DevTools Console (F12)
JSON.parse(localStorage.getItem('e2outlook-events-app-settings')).user
```

### Clear All Data (Reset)
```javascript
localStorage.clear()
location.reload()
```

### Check Firebase Auth State
```javascript
// If Firebase exposed in window
firebase.auth().currentUser
```

### Enable Network Throttling
DevTools → Network tab → set speed to "Slow 3G" to test slow connections

---

## 📱 Expected Profile Page Display

When login succeeds, profile page should show:

```
┌─────────────────────────────────────┐
│  Back  |  My Profile  |  ⋮          │
├─────────────────────────────────────┤
│                                     │
│  [Profile Picture]  John Doe        │
│                    test@iglesia.com  │
│                    (555) 123-4567    │
│                                     │
│  ┌─ Edit Profile ─┐                 │
│  [My info] [Categories] [Groups]    │
│  ┌─────────────────────────────────┐│
│  │ My info                      ___ ││
│  │ ──────────────────────────────── ││
│  │                                   ││
│  │ Name:        John Doe             ││
│  │ Email:       test@iglesia.com     ││
│  │ Phone:       (555) 123-4567       ││
│  │ Address:     123 Main St...       ││
│  │ ...                               ││
│  │                                   ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

---

## ✨ Success Indicators

Login is working correctly when:
- ✅ Toast notifications appear with correct messages
- ✅ Navigation happens automatically after successful auth
- ✅ Error messages are clear and helpful
- ✅ Profile page loads without infinite spinner
- ✅ User data displays correctly on profile
- ✅ Console shows clear progression of steps
- ✅ Form remains functional for retry attempts
- ✅ No errors thrown in console for happy path

---

## 🚨 Common Issues & Quick Fixes

| Issue | Cause | Solution |
|-------|-------|----------|
| "auth/invalid-credential" | User doesn't exist or wrong password | Create test user in Firebase Console |
| Profile spinner never stops | Backend :9999 is down | Start backend or ignore (app continues with Firebase) |
| Profile shows no data | User not in backend OR missing profile structure | Create backend user with proper structure |
| Toast not showing | Rare - check Ionic module import | Should be fine, already in LoginPageModule |
| Can't submit form | Invalid email/password fields | Check form validation rules |
| Redirects to login after login | Redirect loop | Check URL for `/login` redirect param |

---

## 📚 Related Files

- **Login Component:** `src/app/pages/users/login/login.page.ts`
- **Login Template:** `src/app/pages/users/login/login.page.html`
- **Login Styles:** `src/app/pages/users/login/login.page.scss`
- **Profile Component:** `src/app/pages/users/profile/profile.page.ts`
- **User Service:** `src/app/services/user.service.ts`
- **Settings Service:** `src/app/services/app-settings.service.ts`
- **Firebase Config:** `src/environments/environment.ts`
- **Setup Guide:** `FIREBASE_LOGIN_SETUP.md`

---

**Ready to test? Follow the checklist above and verify each scenario! 🚀**
