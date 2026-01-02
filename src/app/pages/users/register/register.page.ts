import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { FirebaseService } from 'src/app/services/firebase.service';
import { UserService } from 'src/app/services/user.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
  registerForm: FormGroup;
  submitting = false;
  showPassword = false;
  showConfirmPassword = false;
  churchId: string = '';
  church: any;

  constructor(
    private fb: FormBuilder,
    private firebaseService: FirebaseService,
    private userService: UserService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      phone: ['']
    }, {
      validators: this.passwordMatchValidator
    });
  }

  ngOnInit() {
    // Get churchId from query params
    this.activatedRoute.queryParams.subscribe(params => {
      this.churchId = params['churchId'] || environment.churchId || '';
      console.log('📝 Register page loaded with churchId:', this.churchId);
      
      // Load church info to display branding
      if (this.churchId) {
        this.loadChurchInfo();
      }
    });
  }

  async loadChurchInfo() {
    try {
      this.church = await this.firebaseService.getChurchById(this.churchId);
      console.log('⛪ Church loaded:', this.church);
    } catch (error) {
      console.error('❌ Error loading church info:', error);
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    return null;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  async onSubmit() {
    if (this.registerForm.invalid) {
      console.log('❌ Form is invalid');
      return;
    }

    this.submitting = true;
    const loading = await this.loadingController.create({
      message: 'Registrando...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const formValue = this.registerForm.value;
      const { email, password, firstName, lastName, phone } = formValue;

      console.log('📝 Registering new user:', email, 'for church:', this.churchId);

      // Create user in Firebase Auth
      const userCredential = await this.firebaseService.createUserWithEmailAndPassword(email, password);
      const uid = userCredential.user.uid;
      console.log('✅ User created in Firebase Auth:', uid);

      // Create user document in Firestore
      const userData = {
        uid: uid,
        email: email,
        name: `${firstName} ${lastName}`,
        firstName: firstName,
        lastName: lastName,
        phone: phone || '',
        cellphone: phone || '',
        churchId: this.churchId,
        role: 'member',
        profile: {
          name: `${firstName} ${lastName}`,
          email: email,
          phone: phone || ''
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await this.firebaseService.createUserDocument(uid, userData);
      console.log('✅ User document created in Firestore');

      // Auto-login: Set the user in UserService
      await this.userService.setUser(userData);
      
      // Save churchId to settings for navigation
      const settings = (this.userService as any).app_settings_service.getSettings();
      settings.lastChurchId = this.churchId;
      (this.userService as any).app_settings_service.saveSettings(settings);
      
      console.log('✅ User logged in automatically');

      await loading.dismiss();

      // Show success message
      const alert = await this.alertController.create({
        header: '¡Registro exitoso!',
        message: 'Tu cuenta ha sido creada correctamente.',
        buttons: ['OK']
      });
      await alert.present();

      // Navigate to profile page with churchId
      this.router.navigateByUrl(`/profile?churchId=${this.churchId}`, { replaceUrl: true });

    } catch (error: any) {
      await loading.dismiss();
      console.error('❌ Registration error:', error);

      let errorMessage = 'Ocurrió un error durante el registro.';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Este correo electrónico ya está registrado.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'El correo electrónico no es válido.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
      }

      const alert = await this.alertController.create({
        header: 'Error',
        message: errorMessage,
        buttons: ['OK']
      });
      await alert.present();
    } finally {
      this.submitting = false;
    }
  }

  goToLogin() {
    // Navigate back to login with churchId preserved
    this.router.navigate(['/login'], {
      queryParams: {
        churchId: this.churchId,
        redirect: this.activatedRoute.snapshot.queryParams['redirect']
      }
    });
  }
}
