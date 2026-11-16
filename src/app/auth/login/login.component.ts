import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule, 
    MatIconModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  hidePassword = true; // Control pentru a arăta/ascunde parola
  isLoading = false;   // Pentru a arăta starea de încărcare pe buton

  private fb = inject(FormBuilder);
  private router = inject(Router);

  constructor() {
    // Inițializarea formularului cu validări stricte
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return; // Oprim execuția dacă formularul nu e completat corect
    }

    this.isLoading = true;
    
    // MOCK: Simulăm o întârziere de rețea (ca și cum am aștepta un răspuns de la backend-ul C#)
    setTimeout(() => {
      console.log('Date de login trimise:', this.loginForm.value);
      this.isLoading = false;
      
      // După conectare, redirecționăm utilizatorul spre profil
      this.router.navigate(['/profile']);
    }, 1500); // 1.5 secunde delay
  }
}