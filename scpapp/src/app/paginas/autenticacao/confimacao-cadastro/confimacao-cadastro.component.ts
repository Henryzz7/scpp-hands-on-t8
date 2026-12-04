import { Component } from '@angular/core';
import { HeaderComponent } from '../componentes/header/header.component';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-confimacao-cadastro',
  imports: [HeaderComponent, RouterLink],
  templateUrl: './confimacao-cadastro.component.html',
  styleUrl: './confimacao-cadastro.component.scss'
})
export class ConfimacaoCadastroComponent {
}
