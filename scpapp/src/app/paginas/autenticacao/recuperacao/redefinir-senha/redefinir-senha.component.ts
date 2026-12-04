import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../componentes/header/header.component';
import { RecuperacaoService } from '../recuperacao.service';
import { Validadores } from '../../../../utils/validadores';

@Component({
  selector: 'app-redefinir-senha',
  imports: [HeaderComponent, ReactiveFormsModule],
  templateUrl: './redefinir-senha.component.html',
  styleUrl: './redefinir-senha.component.scss'
})
export class RedefinirSenhaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private recuperacaoService = inject(RecuperacaoService);

  cadastroForm: FormGroup = this.fb.group(
    {
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', [Validators.required]],
    },
    { validators: [Validadores.senhasIguais('senha', 'confirmarSenha')] }
  );

  token: string | null = null;
  isSalvando = false;
  erro?: string;

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');
    if (!this.token) {
      this.router.navigate(['/login']);
    }
  }

  enviarSenha(): void {
    if (!this.token) {
      return;
    }

    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();
      return;
    }

    const senhaNova = this.cadastroForm.get('senha')?.value;
    this.isSalvando = true;
    this.erro = undefined;

    this.recuperacaoService.salvarNovaSenha(this.token, senhaNova).subscribe({
      next: () => {
        this.isSalvando = false;
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isSalvando = false;
        this.erro = err?.error?.message || 'Erro ao salvar a nova senha.';
      },
    });
  }

  private mustMatch(controlName: string, matchingControlName: string) {
    return (formGroup: FormGroup) => {
      const control = formGroup.get(controlName);
      const matchingControl = formGroup.get(matchingControlName);
      if (!control || !matchingControl) {
        return null;
      }
      if (matchingControl.errors && !matchingControl.errors['mustMatch']) {
        return null;
      }
      if (control.value !== matchingControl.value) {
        matchingControl.setErrors({ mustMatch: true });
      } else {
        matchingControl.setErrors(null);
      }
      return null;
    };
  }

}
