import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';


import { HeaderComponent } from '../componentes/header/header.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';
@Component({
	selector: 'app-login',
	standalone: true,
	imports: [HeaderComponent, ReactiveFormsModule, CommonModule],
	templateUrl: './login.component.html',
	styleUrl: './login.component.scss'
})
export class LoginComponent {
	private fb = inject(FormBuilder);
	private router = inject(Router);
	private service = inject(LoginService)

	mostrarSenha = false;
	mensagemErro = '';
	isLoading = false;

	loginForm: FormGroup = this.fb.group({
		login: ['', [Validators.required]], // aceita e-mail ou CPF
		senha: ['', Validators.required]
	});

	alternarVisualizacaoSenha() {
		this.mostrarSenha = !this.mostrarSenha;
	}

	usuario: Partial<Usuario> = {};

	login(): void {
		if (this.loginForm.invalid) {
			this.loginForm.markAllAsTouched();
			return;
		}

		const loginValor: string = (this.loginForm.value.login || '').trim();
		const somenteDigitos = loginValor.replace(/\D/g, '');
		const ehCpf = somenteDigitos.length === 11;

		const payload = {
			email: ehCpf ? undefined : loginValor,
			cpf: ehCpf ? somenteDigitos : undefined,
			senha: this.loginForm.value.senha,
		}

		this.mensagemErro = '';
		this.isLoading = true;

		this.service.login(payload).subscribe({
			next: (token: string) => {
				this.service.processarLogin(token);
			},
			error: (erro) => {
				this.isLoading = false;
				this.mensagemErro = this.mapearErroLogin(erro);
			},
			complete: () => {
				this.isLoading = false;
			}
		});
	}

	private mapearErroLogin(erro: any): string {
		const status = erro?.status;
		const raw = typeof erro?.error === 'string'
			? erro.error
			: erro?.error?.message;
		const msg = (raw ?? '').toLowerCase();

		if (status === 404 || msg.includes('não encontrado') || msg.includes('nao encontrado')) {
			return 'Usuário não encontrado.';
		}

		if (status === 401 || status === 403 || msg.includes('bad credentials') || msg.includes('credenciais')) {
			return 'E-mail/CPF ou senha incorretos.';
		}

		if (status === 400) {
			return raw || 'Login e senha são obrigatórios.';
		}

		return 'Não foi possível entrar. Tente novamente.';
	}
}
