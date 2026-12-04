import { Routes } from '@angular/router';
import { HomeAlunoComponent } from './paginas/aluno/home-aluno/home-aluno.component';
import { autenticacaoGuard } from './paginas/autenticacao/autenticacao.guard';
import { CadastroComponent } from './paginas/autenticacao/cadastro/cadastro.component';
import { SidebarComponent } from './paginas/autenticacao/componentes/sidebar/sidebar.component';
import { ConfimacaoCadastroComponent } from './paginas/autenticacao/confimacao-cadastro/confimacao-cadastro.component';
import { LoginComponent } from './paginas/autenticacao/login/login.component';
import { RecuperacaoComponent } from './paginas/autenticacao/recuperacao/recuperacao.component';
import { AnexosProjetoCoordenadorComponent } from './paginas/coordenador/anexos-projeto-coordenador/anexos-projeto-coordenador.component';
import { CadastarProjetoCoordenadorComponent } from './paginas/coordenador/cadastar-projeto-coordenador/cadastar-projeto-coordenador.component';
import { DetalhesProjetoCoordenadorComponent } from './paginas/coordenador/detalhes-projeto-coordenador/detalhes-projeto-coordenador.component';
import { EditarPerfilCoordenadorComponent } from './paginas/coordenador/editar-perfil-coordenador/editar-perfil-coordenador.component';
import { MeusProjetosCoodenadorComponent } from './paginas/coordenador/meus-projetos-coodenador/meus-projetos-coodenador.component';
import { NotificacoesCoordenadorComponent } from './paginas/coordenador/notificacoes-coordenador/notificacoes-coordenador.component';
import { PagInicialCoordenadorComponent } from './paginas/coordenador/pag-inicial-coordenador/pag-inicial-coordenador.component';
import { PerfilCoordenadorComponent } from './paginas/coordenador/perfil-coordenador/perfil-coordenador.component';
import { RelatoriosCoordenadorComponent } from './paginas/coordenador/relatorios-coordenador/relatorios-coordenador.component';
import { DetalhesProjetoComponent } from './paginas/gestor/detalhes-projeto/detalhes-projeto.component';
import { GestorAnexarComponent } from './paginas/gestor/gestor-anexar/gestor-anexar.component';
import { GestorDetalhesUsuarioComponent } from './paginas/gestor/gestor-detalhes-usuario/gestor-detalhes-usuario.component';
import { GestorEditarUsuarioComponent } from './paginas/gestor/gestor-editar-usuario/gestor-editar-usuario.component';
import { GestorGerirUsuariosComponent } from './paginas/gestor/gestor-gerir-usuarios/gestor-gerir-usuarios.component';
import { GestorHistoricoProjetosComponent } from './paginas/gestor/gestor-historico-projetos/gestor-historico-projetos.component';
import { GestorHomeComponent } from './paginas/gestor/gestor-home/gestor-home.component';
import { GestorRelatoriosComponent } from './paginas/gestor/gestor-relatorios/gestor-relatorios.component';
import { NotificacoesGestorComponent } from './paginas/gestor/notificacoes-gestor/notificacoes-gestor.component';
import { PainelGestorComponent } from './paginas/gestor/painel-gestor/painel-gestor.component';
import { PerfilGestorComponent } from './paginas/gestor/perfil-gestor/perfil-gestor.component';

import { EditarPerfilComponent } from './paginas/aluno/editar-perfil/editar-perfil.component';
import { NotificoesAlunoComponent } from './paginas/aluno/notificoes-aluno/notificoes-aluno.component';
import { PerfilAlunoComponent } from './paginas/aluno/perfil-aluno/perfil-aluno.component';
import { ProjetosAlunoComponent } from './paginas/aluno/projetos-aluno/projetos-aluno.component';
import { DetalhesProjetoAlunoComponent as DetalhesProjetoAlunoComponent } from './paginas/aluno/detalhes-projeto/detalhes-projeto.component';
import { MenuMobileComponent } from './paginas/autenticacao/componentes/menu-mobile/menu-mobile.component';
import { RedefinirSenhaComponent } from './paginas/autenticacao/recuperacao/redefinir-senha/redefinir-senha.component';
import { resetTokenGuard } from './paginas/autenticacao/recuperacao/reset-token.guard';
import { AnexarAtaComponent } from './paginas/centros/anexar-ata/anexar-ata.component';
import { CentroHomeComponent } from './paginas/centros/centro-home/centro-home.component';
import { DetalhesProjetoCentroComponent } from './paginas/centros/detalhes-projeto-centro/detalhes-projeto-centro.component';
import { PainelProjetosComponent } from './paginas/centros/painel-projetos/painel-projetos.component';
import { PerfilCentroComponent } from './paginas/centros/perfil-centro/perfil-centro.component';
import { NotificacoesCentroComponent } from './paginas/centros/notificacoes-centro/notificacoes-centro.component';
import { AdeferendoComponent } from './paginas/centros/adeferendo/adeferendo.component';
import { DetalhesProjetoProgramaComponent } from './paginas/programas-pos/detalhes-projeto-programa/detalhes-projeto-programa.component';
import { NotificacoesProgramaComponent } from './paginas/programas-pos/notificacoes-programa/notificacoes-programa.component';
import { PainelProjetosProgramaComponent } from './paginas/programas-pos/painel-projetos-programa/painel-projetos-programa.component';
import { AvaliarProjetoProgramaComponent } from './paginas/programas-pos/avaliar-projeto-programa/avaliar-projeto-programa.component';
import { PerfilProgramaComponent } from './paginas/programas-pos/perfil-programa/perfil-programa.component';
import { ProgramaPosHomeComponent } from './paginas/programas-pos/programa-pos-home/programa-pos-home.component';

export const routes: Routes = [
    // Rotas Públicas
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'cadastro', component: CadastroComponent },
    { path: 'cadastro/confirmacao-cadastro', component: ConfimacaoCadastroComponent },
    { path: 'recuperacao', component: RecuperacaoComponent },
    { path: 'recuperacao/redefinir-senha', component: RedefinirSenhaComponent, canActivate: [resetTokenGuard] },

    // Painel Coordenador
    {
        path: 'painel/coordenador',
        canActivate: [autenticacaoGuard],
        data: { tipo: 'COORDENADOR' },
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', component: PagInicialCoordenadorComponent },
            { path: 'meus-projetos', component: MeusProjetosCoodenadorComponent },
            { path: 'cadastrar-projeto', component: CadastarProjetoCoordenadorComponent },
            { path: 'notificacoes', component: NotificacoesCoordenadorComponent },
            { path: 'perfil', component: PerfilCoordenadorComponent },
            { path: 'editar-perfil', component: EditarPerfilCoordenadorComponent },
            { path: 'relatorios', component: RelatoriosCoordenadorComponent },
            { path: 'detalhes/:id', component: DetalhesProjetoCoordenadorComponent },
            { path: 'anexos/:id', component: AnexosProjetoCoordenadorComponent }
        ]
    },

    // Alias (legado): Centro de Lotação -> Centro
    { path: 'painel/centro_lotacao', redirectTo: 'painel/centro', pathMatch: 'full' },
    { path: 'painel/centro_lotacao/home', redirectTo: 'painel/centro/home', pathMatch: 'full' },
    { path: 'painel/centro_lotacao/projetos', redirectTo: 'painel/centro/projetos', pathMatch: 'full' },
    { path: 'painel/centro_lotacao/perfil', redirectTo: 'painel/centro/perfil', pathMatch: 'full' },
    { path: 'painel/centro_lotacao/anexar-ata/:id', redirectTo: 'painel/centro/anexar-ata/:id', pathMatch: 'full' },
    { path: 'painel/centro_lotacao/avaliar/:id', redirectTo: 'painel/centro/avaliar/:id', pathMatch: 'full' },
    { path: 'painel/centro_lotacao/detalhes/:id', redirectTo: 'painel/centro/detalhes/:id', pathMatch: 'full' },

    { path: 'painel/pos_graduacao', redirectTo: 'painel/programa-pos', pathMatch: 'full' },
    { path: 'painel/pos_graduacao/home', redirectTo: 'painel/programa-pos/home', pathMatch: 'full' },
    { path: 'painel/pos_graduacao/projetos', redirectTo: 'painel/programa-pos/projetos', pathMatch: 'full' },
    { path: 'painel/pos_graduacao/perfil', redirectTo: 'painel/programa-pos/perfil', pathMatch: 'full' },
    { path: 'painel/pos_graduacao/detalhes/:id', redirectTo: 'painel/programa-pos/detalhes/:id', pathMatch: 'full' },
    { path: 'painel/pos_graduacao/avaliar/:id', redirectTo: 'painel/programa-pos/avaliar/:id', pathMatch: 'full' },
    { path: 'painel/pos_graduacao/notificacoes', redirectTo: 'painel/programa-pos/notificacoes', pathMatch: 'full' },

    // Painel Gestor
    {
        path: 'painel/gestor',
        canActivate: [autenticacaoGuard],
        data: { tipo: 'GESTOR' },
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', component: GestorHomeComponent },
            { path: 'painel', component: PainelGestorComponent },
            { path: 'detalhes/:id', component: DetalhesProjetoComponent },
            { path: 'anexar/:id', component: GestorAnexarComponent },
            { path: 'notificacoes', component: NotificacoesGestorComponent },
            { path: 'perfil', component: PerfilGestorComponent },
            {
              path: 'usuarios',
              children: [
                { path: '', component: GestorGerirUsuariosComponent },
                { path: 'detalhes/:id', component: GestorDetalhesUsuarioComponent },
                { path: 'editar/:id', component: GestorEditarUsuarioComponent },
              ]
            },
            { path: 'relatorios', component: GestorRelatoriosComponent },
            { path: 'projetos', component: GestorHistoricoProjetosComponent }
        ]
    },

    // Painel Aluno / Colaborador
    {
        path: 'painel/colaborador',
        //canActivate: [autenticacaoGuard],
        data: { tipo: 'COLABORADOR' },
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', component: HomeAlunoComponent },
            { path: 'projetos', component: ProjetosAlunoComponent },
            { path: 'perfil', component: PerfilAlunoComponent },
            { path: 'editar-perfil', component: EditarPerfilComponent },
            { path: 'notificacoes', component: NotificoesAlunoComponent },
            { path: 'detalhes/:id', component: DetalhesProjetoAlunoComponent }
        ]
    },

    // Painel Centros
    {
      path: 'painel/centro',
      //canActivate: [autenticacaoGuard],
      data: { tipo: 'CENTRO_LOTACAO' },
      children: [
        { path: '', redirectTo: 'home', pathMatch: 'full' },
        { path: 'home', component: CentroHomeComponent },
        { path: 'projetos', component: PainelProjetosComponent },
        { path: 'avaliar/:id', component: AnexarAtaComponent },
        { path: 'perfil', component: PerfilCentroComponent },
        { path: 'anexar-ata/:id', component: AnexarAtaComponent },
        { path: 'detalhes/:id', component: DetalhesProjetoCentroComponent },
        { path: 'notificacoes', component: NotificacoesCentroComponent },
        { path: 'adeferendo/:id', component: AdeferendoComponent }
      ]
    },

    // Painel Programa de Pós-Graduação
    {
      path: 'painel/programa-pos',
      canActivate: [autenticacaoGuard],
      data: { tipo: 'PROGRAMA_POS' },
      children: [
        { path: '', redirectTo: 'home', pathMatch: 'full' },
        { path: 'home', component: ProgramaPosHomeComponent },
        { path: 'projetos', component: PainelProjetosProgramaComponent },
        { path: 'avaliar/:id', component: AvaliarProjetoProgramaComponent },
        { path: 'perfil', component: PerfilProgramaComponent },
        { path: 'detalhes/:id', component: DetalhesProjetoProgramaComponent },
        { path: 'notificacoes', component: NotificacoesProgramaComponent }
      ]
    },

    // Home Geral
    {
      path: 'painel/side-bar',
      component: SidebarComponent,
      canActivate: [autenticacaoGuard]
    },
    {
      path: 'painel/menu-mobile',
      component: MenuMobileComponent,
      canActivate: [autenticacaoGuard]
    }
];
