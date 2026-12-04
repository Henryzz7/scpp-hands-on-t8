import { Component, inject, OnInit } from '@angular/core';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule, ɵInternalFormsSharedModule } from "@angular/forms";
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { Projeto } from '../../compartilhado/projetos/projetos';
import { ProjetosAlunoService } from './projetos-aluno.service';
import { Router } from '@angular/router';
import { RespostaRequisicao } from '../../compartilhado/paginacao/resposta-requisicao';
import { RequisicaoPaginada } from '../../compartilhado/paginacao/requisicao-paginada';


@Component({
  selector: 'app-projetos-aluno',
  imports: [SidebarComponent, CommonModule, ɵInternalFormsSharedModule, MenuMobileComponent],
  templateUrl: './projetos-aluno.component.html',
  styleUrl: './projetos-aluno.component.scss'
})
export class ProjetosAlunoComponent implements OnInit{


  get isMobile() {
    return this.responsiveService.isMobile;
  }

  constructor(private responsiveService: ResponsiveService) {}

  private servico = inject(ProjetosAlunoService);
  private router = inject(Router);

   respostaRequisicao: RespostaRequisicao<Projeto> = <RespostaRequisicao<Projeto>>{};
    private requisicaoPaginada: RequisicaoPaginada = new RequisicaoPaginada();


  projetosAluno: any[] =[]

  ngOnInit(): void {
    this.consultarProjetos();
  }

  consultarProjetos(): void {
    this.servico.consultarProjetos(this.requisicaoPaginada).subscribe({
      next: resposta => {
        this.projetosAluno = resposta.content;
        this.respostaRequisicao = resposta;
      }
    });
  }

  verDetalhes(projeto: Projeto): void {
    if (!projeto?.id) {
      console.error('Projeto sem ID:', projeto);
      return;
    }
    console.log('Navegando para detalhes do projeto:', projeto.id, projeto.titulo);
    this.router.navigate(['/painel/colaborador/detalhes', projeto.id]);
  }


  // projetosAluno =[
  //   {
  //      titulo: 'jajjaaj',
  //      coordenador: 'Giovana Costa',
  //     cargaHoraria: "40h",
  //     status: 'Em andamento'
  //   },
  //   {
  //     titulo: 'jajjaaj',
  //     coordenador: 'Fulano de Tal',
  //     cargaHoraria: "40h",
  //     status: 'Em andamento'
  //   }
  //  ]

  detalhesProjeto(projeto: Projeto): void {
		this.router.navigate(['/painel/colaborador/detalhes/:id', projeto.id]);
	}

}
