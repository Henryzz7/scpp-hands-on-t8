import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from "../../autenticacao/componentes/sidebar/sidebar.component";
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, ETipoProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { PainelGestorService } from '../painel-gestor/painel-gestor.service';

import { Chart, registerables } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels'; // 1. Importar
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
Chart.register(...registerables, ChartDataLabels);

@Component({
  selector: 'app-gestor-home',
  imports: [SidebarComponent, RouterLink, MenuMobileComponent],
  templateUrl: './gestor-home.component.html',
  styleUrl: './gestor-home.component.scss'
})
export class GestorHomeComponent implements OnInit {
  private painelGestorService = inject(PainelGestorService);
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);

  // Adicione estas propriedades na classe
  programas: Usuario[] = [];
  listaAtiva: Usuario[] = []; // Esta lista será usada pelos gráficos
  filtroAtual: 'CENTROS' | 'PROGRAMA' = 'CENTROS';

  saudacao = 'Bem-vindo';
  totalCadastrosPendentes = 0;
  totalProjetosAvaliacao = 0;
  totalProjetosEncerramento = 0;

  projetos: Projeto[] = [];
  centros: Usuario[] = []

  public tituloBarra = '';

  constructor(private responsiveService: ResponsiveService) { }

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  ngOnInit(): void {
    this.saudacao = this.obterSaudacao();
    this.carregarIndicadores();
    this.carregarCentros();

  }

  private obterSaudacao(): string {
    const hora = new Date().getHours();
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  private carregarIndicadores(): void {
    this.painelGestorService.consultarPendentes().subscribe({
      next: (resposta) => {
        this.totalCadastrosPendentes = Number(resposta?.page?.totalElements ?? resposta?.content?.length ?? 0);
      }
    });

    this.projetoService.consultar().subscribe({
      next: (projetos) => {
        this.projetos = projetos;

        this.totalProjetosAvaliacao = projetos.filter((p) => p.status === EStatusProjeto.AGUARDANDO_VALIDACAO).length;
        this.totalProjetosEncerramento = projetos.filter((p) => p.status === EStatusProjeto.CONCLUIDO).length;

        //=============GRAFICO=========================
        this.renderizarGraficos(this.projetos);
      }
    });
  }

  // Atualize o carregarCentros para carregar ambos
  private carregarCentros() {
    this.usuarioService.consultar().subscribe({
      next: (response: any) => {
        const todos = response?.content || [];
        // Filtra os dois tipos
        this.centros = todos.filter((u: any) => u.tipo === 'CENTRO_LOTACAO');
        this.programas = todos.filter((u: any) => u.tipo === 'PROGRAMA_POS');

        // Define a lista inicial (Centros)
        this.listaAtiva = this.centros;

        // Se os projetos já chegaram, renderiza
        if (this.projetos.length > 0) {
          this.renderizarGraficos(this.projetos);
        }
      }
    });
  }

  // Atualize o carregarCentros para carregar ambos
  // private carregarCentros() {
  //   this.usuarioService.consultar().subscribe({
  //     next: (response: any) => {
  //       const todos = response?.content || [];
  //       // Filtra os dois tipos
  //       this.centros = todos.filter((u: any) => u.tipo === 'CENTRO_LOTACAO');
  //       this.programas = todos.filter((u: any) => u.tipo === 'PROGRAMA_POS');

  //       // Define a lista inicial (Centros)
  //       this.listaAtiva = this.centros;

  //       // Se os projetos já chegaram, renderiza
  //       if (this.projetos.length > 0) {
  //         this.renderizarGraficos(this.projetos);
  //       }
  //     }
  //   });
  // }

  // Método para alternar o filtro
  alternarFiltro(valor: string) {
    if (valor === 'PROGRAMA') {
      this.listaAtiva = this.programas;
      this.filtroAtual = 'PROGRAMA';
    } else {
      this.listaAtiva = this.centros;
      this.filtroAtual = 'CENTROS';
    }
    this.renderizarGraficos(this.projetos);
  }

  // ========================GRAFICOS============================
  private chartCentros: any;
  private chartTipos: any;
  private chartPcd: any;

  renderizarGraficos(projetos: Projeto[]): void {
    const _sugested = 10;
    const _bar_color = '#2196f3';

    // 1. Inicializar o mapa com a LISTA ATIVA (Centros ou Programas)
    const distribuicaoMap: any = {};
    this.listaAtiva.forEach(item => {
      const nomeExibicao = item.nome.split(" ")[0];
      distribuicaoMap[nomeExibicao] = 0;
    });

    // 2. Contabilizar os projetos usando o campo dinâmico
    projetos.forEach(p => {
      // Escolhe o campo do projeto baseado no filtro atual
      const campoProjeto = this.filtroAtual === 'CENTROS' ? p.centroLotacao : p.programaPos;

      if (campoProjeto) {
        const chave = campoProjeto.split(" ")[0];
        if (distribuicaoMap.hasOwnProperty(chave)) {
          distribuicaoMap[chave]++;
        }
      }
    });

    // 3. Processar dados PCD usando a mesma lógica
    const pcdMap: any = {};
    Object.keys(distribuicaoMap).forEach(nome => pcdMap[nome] = 0);

    projetos.forEach(p => {
      if (p.incluiPcd) {
        console.log("inclui ");
        const campoProjeto = this.filtroAtual === 'CENTROS' ? p.centroLotacao : p.programaPos;
        console.log(p);

        if (campoProjeto) {
          console.log("campo");

          const chave = campoProjeto.split(" ")[0];
          if (pcdMap.hasOwnProperty(chave)) {
            pcdMap[chave]++;
          }
        }
      }
    });

    // 4. Tipos de Projeto (Pizza) permanece global
    const tiposMap = projetos.reduce((acc: any, p) => {
      const tipo = p.tipo || 'Outros';
      acc[tipo] = (acc[tipo] || 0) + 1;
      return acc;
    }, {});

    // --- O restante da renderização dos gráficos (destruir e criar) segue igual ---

    if (this.chartCentros) this.chartCentros.destroy();
    if (this.chartTipos) this.chartTipos.destroy();
    if (this.chartPcd) this.chartPcd.destroy();

    // 5. Atualizar os Labels do gráfico de barras para refletir a escolha
    console.log(this.filtroAtual);

    this.tituloBarra = this.filtroAtual === 'CENTROS' ? 'Projetos por Centro' : 'Projetos por Programa';

    this.chartCentros = new Chart('canvasCentros', {
      type: 'bar',
      data: {
        labels: Object.keys(distribuicaoMap), // Usa o mapa dinâmico
        datasets: [{
          label: this.tituloBarra,
          data: Object.values(distribuicaoMap),
          backgroundColor: _bar_color,
        }],
      },
      options: {
        // 1. Alterado para 'x' ou removido (o padrão do Chart.js é vertical)
        indexAxis: 'x',
        responsive: true,
        aspectRatio: 3,
        scales: {
          // 2. A configuração de valores numéricos passa para o eixo Y
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              precision: 0
            },
            suggestedMax: _sugested
          },
          // 3. Eixo X agora lida apenas com os nomes (labels)
          x: {
            grid: {
              display: false // Opcional: remove as linhas de grade verticais para limpar o visual
            }
          },
        },
        plugins: {
          legend: {
            display: false // Opcional: esconde a legenda se quiser mais espaço para as barras
          },
          // CONFIGURAÇÃO DOS NÚMEROS NAS FATIAS:
          datalabels: {
            color: '#fff', // Cor do texto
            font: {
              weight: 'bold',
              size: 14
            },
            formatter: (value) => {
              return value; // Retorna o número puro na fatia
            },
            // Garante que o número só apareça se a fatia for grande o suficiente
            display: (context) => {
              // Força o TypeScript a entender que o dado é um número
              const valor = context.dataset.data[context.dataIndex] as number;
              return valor > 0;
            }
          }
        }
      }
    });


    // Criar Gráfico de Pizza (Tipos)
    this.chartTipos = new Chart('canvasTipos', {
      type: 'pie',
      data: {
        labels: Object.keys(tiposMap),
        datasets: [
          {
            data: Object.values(tiposMap),
            backgroundColor: ['#4caf50', '#2196f3', '#ffc107', '#f44336'],
            hoverOffset: 5
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: { position: 'right' },
          // CONFIGURAÇÃO DOS NÚMEROS NAS FATIAS:
          datalabels: {
            color: '#fff', // Cor do texto
            font: {
              weight: 'bold',
              size: 14
            },
            formatter: (value) => {
              return value; // Retorna o número puro na fatia
            },
            // Garante que o número só apareça se a fatia for grande o suficiente
            display: (context) => {
              // Força o TypeScript a entender que o dado é um número
              const valor = context.dataset.data[context.dataIndex] as number;
              return valor > 0;
            }
          }
        },
      },
    });

    // Criar Gráfico de Barras (Centros)
    this.chartPcd = new Chart('canvasPcd', {
      type: 'bar',
      data: {
        labels: Object.keys(pcdMap),
        datasets: [{
          label: 'Projetos com PCD',
          data: Object.values(pcdMap),
          backgroundColor: _bar_color,
        }],
      },
      options: {
        responsive: true,
        aspectRatio: 3,
        plugins: {
          legend: { position: 'top', display: false },

          datalabels: {
            color: '#fff', // Cor do texto
            font: {
              weight: 'bold',
              size: 14
            },
            formatter: (value) => {
              return value; // Retorna o número puro na fatia
            },
            // Garante que o número só apareça se a fatia for grande o suficiente
            display: (context) => {
              // Força o TypeScript a entender que o dado é um número
              const valor = context.dataset.data[context.dataIndex] as number;
              return valor > 0;
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true, // Garante que o gráfico comece no zero
            ticks: {
              stepSize: 1,      // Força a escala a pular de 1 em 1 unidade
              precision: 0      // Garante que não apareçam casas decimais
            },
            suggestedMax: _sugested
          }
        },

      },
    });
  }
}