import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NavController, ToastController, AlertController, IonRouterOutlet } from '@ionic/angular';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { AppSettingsService } from 'src/app/services/app-settings.service';
import { FirebaseService, Church } from 'src/app/services/firebase.service';
import { UserService } from 'src/app/services/user.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit, OnDestroy {

  churchId: string = '';
  church: Church | null = null;
  loadingChurch = false;
  submitting = false;
  showPassword = false;
  authError: string | null = null;
  loginForm!: FormGroup;

  constructor(
    private nav_ctrl: NavController,
    private router: Router,
    private formBuilder: FormBuilder,
    private app_settings_service: AppSettingsService,
    private activated_route: ActivatedRoute,
    private firebaseService: FirebaseService,
    private auth: Auth,
    private userService: UserService,
    private toastController: ToastController,
    private alertController: AlertController,
    private routerOutlet: IonRouterOutlet,
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit() {
    this.resolveChurchId();
    if (this.churchId) {
      this.loadChurch();
    }
  }

  ionViewWillEnter() {
    // Check if user is already logged in - if so, skip login and go to profile
    const user = this.app_settings_service.getUser();
    const firebaseUser = this.auth.currentUser;
    
    console.log('🔍 Login page ionViewWillEnter - checking authentication');
    console.log('📦 LocalStorage user:', user ? 'Found' : 'Not found');
    console.log('🔥 Firebase Auth user:', firebaseUser ? 'Found' : 'Not found');
    
    // If user is authenticated (either in localStorage or Firebase), redirect to profile immediately
    if (user || firebaseUser) {
      console.log('✅ User already logged in, redirecting to profile immediately');
      
      // Use setTimeout 0 to ensure this happens after Angular's change detection
      setTimeout(() => {
        this.nav_ctrl.navigateRoot('/profile', {
          animated: false, // No animation to prevent flicker
          replaceUrl: true
        });
      }, 0);
      return;
    }
    
    console.log('ℹ️ No active session, showing login form');
  }

  ngOnDestroy() {
    // Cleanup: ensure form and component state is cleared
    console.log('🧹 LoginPage destroyed - cleaning up');
    this.loginForm.reset();
    this.authError = null;
    this.submitting = false;
  }

  async signInWithEmailPassword() {
    if (this.loginForm.invalid || this.submitting) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const email = this.loginForm.value.email?.trim();
    const password = this.loginForm.value.password;
    if (!email || !password) {
      return;
    }

    this.submitting = true;
    this.authError = null;

    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      console.log('✅ Firebase authentication successful:', userCredential.user.email);
      await this.showToast('✅ Iniciando sesión...', 'top', 2000);
      await this.finishAppLogin(email, password, userCredential);
    } catch (error: any) {
      console.error('❌ Firebase login failed', error);
      this.authError = this.mapAuthError(error);
      this.submitting = false;
      await this.showToast(`❌ ${this.authError}`, 'bottom', 4000);
    }
  }

  private async finishAppLogin(email: string, password: string, userCredential: any) {
    const orgId = Number(this.churchId || environment.churchId || 0) || undefined;
    try {
      const userData = await this.userService.login({
        usuario: email,
        password,
        idIglesia: orgId,
        idOrganization: orgId,
      });
      const userObj: any = userData && typeof userData === 'object' ? userData : null;
      if (userObj) {
        console.log('✅ Backend login successful, user:', userObj.nombre || userObj.email);
        // Persist user and organization so profile page recognizes the session
        this.userService.setUser(userObj);
        if (orgId) {
          const org = userObj.organization || {
            idOrganization: orgId,
            idIglesia: orgId,
            nombre: this.church?.nombre,
          };
          this.app_settings_service.saveOrganization(org);
        }
      }
    } catch (error) {
      console.error('⚠️ App login bridge failed (backend :9999 may be down), proceeding with Firebase session only', error);
      // Backend failed, create user object from Firebase Auth + Firestore
      const firebaseUser = userCredential.user;
      
      // Try to get additional user data from Firestore
      let firestoreUserData: any = null;
      try {
        const userDoc = await this.firebaseService.getUserFromFirestore(firebaseUser.uid);
        if (userDoc) {
          firestoreUserData = userDoc;
          console.log('📝 Loaded user data from Firestore:', userDoc);
        }
      } catch (err) {
        console.log('ℹ️ No Firestore user document found, using Firebase Auth data only');
      }

      // Merge Firebase Auth + Firestore data
      const minimalUser: any = {
        idUser: firebaseUser.uid,
        email: firebaseUser.email,
        emailVerified: firebaseUser.emailVerified,
        first_name: firestoreUserData?.first_name || firebaseUser.displayName?.split(' ')[0] || email.split('@')[0],
        last_name: firestoreUserData?.last_name || firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
        nombre: firestoreUserData?.nombre || firebaseUser.displayName || email.split('@')[0],
        cellphone: firestoreUserData?.cellphone || firestoreUserData?.phoneNumber || firebaseUser.phoneNumber || '',
        profile: {
          picture: firestoreUserData?.profile?.picture || firebaseUser.photoURL || '',
          birthdate: firestoreUserData?.profile?.birthdate || firestoreUserData?.birthdate || '',
          gender: firestoreUserData?.profile?.gender || firestoreUserData?.gender || '',
          marital_status: firestoreUserData?.profile?.marital_status || firestoreUserData?.marital_status || '',
          street: firestoreUserData?.profile?.street || firestoreUserData?.address?.street || '',
          city: firestoreUserData?.profile?.city || firestoreUserData?.address?.city || '',
          state: firestoreUserData?.profile?.state || firestoreUserData?.address?.state || '',
          zip_code: firestoreUserData?.profile?.zip_code || firestoreUserData?.address?.zip_code || '',
          country: firestoreUserData?.profile?.country || firestoreUserData?.address?.country || '',
          full_address: firestoreUserData?.profile?.full_address || ''
        },
        summary: {
          categories: firestoreUserData?.summary?.categories || 0,
          processes: firestoreUserData?.summary?.processes || 0,
          directories: firestoreUserData?.summary?.directories || 0,
          levels: firestoreUserData?.summary?.levels || 0,
          donations: firestoreUserData?.summary?.donations || 0,
          groups: firestoreUserData?.summary?.groups || 0,
          events: firestoreUserData?.summary?.events || 0,
          tickets: firestoreUserData?.summary?.tickets || 0,
          commitments: firestoreUserData?.summary?.commitments || 0,
          disciples: firestoreUserData?.summary?.disciples || 0
        },
        // Include all Firebase metadata
        firebaseMetadata: {
          uid: firebaseUser.uid,
          creationTime: firebaseUser.metadata?.creationTime,
          lastSignInTime: firebaseUser.metadata?.lastSignInTime,
          providerId: firebaseUser.providerId
        }
      };
      console.log('✅ Created complete user from Firebase Auth + Firestore:', minimalUser.email);
      console.log('User data:', JSON.stringify(minimalUser, null, 2));
      this.userService.setUser(minimalUser);
      if (orgId) {
        const org = {
          idOrganization: orgId,
          idIglesia: orgId,
          nombre: this.church?.nombre || 'My Church',
        };
        this.app_settings_service.saveOrganization(org);
      }
    } finally {
      this.submitting = false;
      // Always redirect after login attempt (success or Firebase-only fallback)
      await this.onLogin();
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async goToRegister() {
    console.log('📝 Navigating to registration with churchId:', this.churchId);
    // Navigate to registration with churchId preserved
    this.router.navigate(['/register'], {
      queryParams: {
        churchId: this.churchId,
        redirect: this.activated_route.snapshot.queryParams['redirect']
      }
    });
  }

  private mapAuthError(error: any): string {
    const code = error?.code || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/invalid-email':
      case 'auth/invalid-login-credentials':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Correo o contraseña incorrectos.';
      case 'auth/too-many-requests':
        return 'Demasiados intentos. Intenta de nuevo en unos minutos.';
      case 'auth/network-request-failed':
        return 'Sin conexión. Verifica tu internet e inténtalo de nuevo.';
      default:
        return 'No pudimos iniciar sesión. Intenta de nuevo.';
    }
  }

  private resolveChurchId() {
    // Prefer explicit query param, then stored organization, then environment default
    this.churchId = this.activated_route.snapshot.queryParamMap.get('churchId') || '';

    const settingsOrg: any = this.app_settings_service.getSettings()?.organization;
    if (!this.churchId && settingsOrg?.idIglesia) {
      this.churchId = String(settingsOrg.idIglesia);
    }

    if (!this.churchId && environment.singleChurchMode && environment.churchId) {
      this.churchId = String(environment.churchId);
    }
  }

  private async loadChurch() {
    try {
      this.loadingChurch = true;
      this.church = await this.firebaseService.getChurchById(this.churchId);
    } catch (error) {
      console.error('❌ Failed to load church for login header:', error);
      this.church = null;
    } finally {
      this.loadingChurch = false;
    }
  }

  private async onLogin() {
    try {
      // Always redirect to profile after login
      const redirect = '/profile';
      
      console.log('✅ Login successful, redirecting to profile');
      
      // Show success message
      await this.showToast('✅ Sesión iniciada correctamente', 'top', 1500);
      
      // Small delay to ensure user data is persisted before navigation
      await new Promise(resolve => setTimeout(resolve, 300));
      
      console.log('🔄 Clearing navigation stack and navigating to:', redirect);
      
      // Use navigateRoot with both animated: false and replaceUrl: true
      const result = await this.nav_ctrl.navigateRoot(redirect, { 
        animated: false,
        replaceUrl: true
      });
      
      if (result) {
        console.log('✅ Navigation to', redirect, 'successful');
      } else {
        console.error('❌ Navigation via NavController failed, trying Router');
        // If NavController fails, use Angular Router for guaranteed stack clearing
        await this.router.navigateByUrl(redirect, { replaceUrl: true });
      }
      
      // Extra delay to ensure DOM cleanup
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (navError) {
      console.error('❌ Navigation error:', navError);
      // Fallback: try Router with replaceUrl
      try {
        await this.router.navigateByUrl('/profile', { replaceUrl: true });
      } catch (fallbackError) {
        console.error('❌ All navigation attempts failed:', fallbackError);
        await this.showToast('❌ Failed to navigate to profile', 'bottom', 2000);
      }
    }
  }

  private async showToast(message: string, position: 'top' | 'middle' | 'bottom' = 'bottom', duration: number = 2000) {
    const toast = await this.toastController.create({
      message,
      duration,
      position,
      color: message.includes('✅') ? 'success' : 'danger',
    });
    await toast.present();
  }

}
