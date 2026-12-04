import { Component } from '@angular/core';
import { HeaderComponent } from '../componentes/header/header.component';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { emitDistinctChangesOnlyDefaultValue } from '@angular/compiler';
import { FormsModule } from '@angular/forms';
import { RecuperacaoService } from './recuperacao.service';

@Component({
  selector: 'app-recuperacao',
  imports: [HeaderComponent, FormsModule],
  templateUrl: './recuperacao.component.html',
  styleUrl: './recuperacao.component.scss'
})
export class RecuperacaoComponent {
  private router = inject(Router);
  private recuperacaoService = inject(RecuperacaoService);

  email = signal('');
  isEnviado = signal(false);


  enviarEmail() {
      if (this.email()) {
        const emailValue = this.email().trim().toLowerCase();

        this.recuperacaoService.enviarToken(emailValue).subscribe({
          next: () => {
            console.log('Email de recuperação enviado para:', emailValue);
            this.isEnviado.set(true);
          },
          error: (error) => {
            console.error('Erro ao enviar email de recuperação:', error);
            this.isEnviado.set(false);
          }
        });

        this.isEnviado.set(true);
}}
  voltarparaLogin() {
      this.router.navigate(['/login']);
  }

 

}
