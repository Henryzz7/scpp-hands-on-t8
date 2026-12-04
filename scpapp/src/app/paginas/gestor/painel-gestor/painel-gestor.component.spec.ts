import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { ConfirmacaoService } from '../../compartilhado/modal-confirmacao/confirmacao.service';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { PainelGestorComponent } from './painel-gestor.component';
import { PainelGestorService } from './painel-gestor.service';

describe('PainelGestorComponent', () => {
  let component: PainelGestorComponent;
  let fixture: ComponentFixture<PainelGestorComponent>;
  let painelGestorService: jasmine.SpyObj<PainelGestorService>;
  let projetoService: jasmine.SpyObj<ProjetoService>;
  let confirmacaoService: jasmine.SpyObj<ConfirmacaoService>;
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let feedbackVisualService: jasmine.SpyObj<FeedbackVisualService>;
  let loadingOverlayService: LoadingOverlayService;

  beforeEach(async () => {
    painelGestorService = jasmine.createSpyObj<PainelGestorService>('PainelGestorService', [
      'consultarPendentes',
      'aprovarUsuario',
      'reprovarUsuario',
    ]);
    projetoService = jasmine.createSpyObj<ProjetoService>('ProjetoService', ['consultar', 'avaliar']);
    confirmacaoService = jasmine.createSpyObj<ConfirmacaoService>('ConfirmacaoService', [
      'confirmar',
      'solicitarMotivo',
    ]);
    usuarioService = jasmine.createSpyObj<UsuarioService>('UsuarioService', ['consultarPorId']);
    feedbackVisualService = jasmine.createSpyObj<FeedbackVisualService>('FeedbackVisualService', [
      'aviso',
      'erro',
      'info',
      'sucesso',
    ]);

    painelGestorService.consultarPendentes.and.returnValue(of({ content: [] } as any));
    painelGestorService.aprovarUsuario.and.returnValue(of(void 0));
    painelGestorService.reprovarUsuario.and.returnValue(of(void 0));
    projetoService.consultar.and.returnValue(of([]));
    projetoService.avaliar.and.returnValue(of(void 0));
    confirmacaoService.confirmar.and.returnValue(Promise.resolve(true));
    confirmacaoService.solicitarMotivo.and.returnValue(Promise.resolve('motivo'));
    usuarioService.consultarPorId.and.returnValue(of({ nome: 'Usuario' } as any));

    await TestBed.configureTestingModule({
      imports: [PainelGestorComponent],
      providers: [
        provideRouter([]),
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false)
          }
        },
        {
          provide: PainelGestorService,
          useValue: painelGestorService
        },
        {
          provide: ProjetoService,
          useValue: projetoService
        },
        {
          provide: ConfirmacaoService,
          useValue: confirmacaoService
        },
        {
          provide: UsuarioService,
          useValue: usuarioService
        },
        {
          provide: FeedbackVisualService,
          useValue: feedbackVisualService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PainelGestorComponent);
    component = fixture.componentInstance;
    loadingOverlayService = TestBed.inject(LoadingOverlayService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should activate the shared loading overlay while approving a pending user', async () => {
    const aprovacao$ = new Subject<void>();
    const usuario = { id: 1, nome: 'Usuario Teste', email: 'usuario@teste.com' } as Usuario;

    painelGestorService.aprovarUsuario.and.returnValue(aprovacao$.asObservable());

    await component.aprovar(usuario);
    fixture.detectChanges();

    expect(loadingOverlayService.ativo()).toBeTrue();
    expect(loadingOverlayService.mensagemAtual()).toBe('Aprovando cadastro...');

    aprovacao$.next();
    aprovacao$.complete();
    fixture.detectChanges();

    expect(loadingOverlayService.ativo()).toBeFalse();
    expect(painelGestorService.consultarPendentes).toHaveBeenCalledTimes(2);
  });

  it('should activate the shared loading overlay while rejecting a pending user', async () => {
    const reprovacao$ = new Subject<void>();
    const usuario = { id: 2, nome: 'Usuario Teste', email: 'usuario@teste.com' } as Usuario;

    painelGestorService.reprovarUsuario.and.returnValue(reprovacao$.asObservable());
    confirmacaoService.solicitarMotivo.and.returnValue(Promise.resolve('Dados inconsistentes'));

    await component.reprovar(usuario);
    fixture.detectChanges();

    expect(loadingOverlayService.ativo()).toBeTrue();
    expect(loadingOverlayService.mensagemAtual()).toBe('Reprovando cadastro...');
    expect(painelGestorService.reprovarUsuario).toHaveBeenCalledWith(usuario, 'Dados inconsistentes');

    reprovacao$.next();
    reprovacao$.complete();
    fixture.detectChanges();

    expect(loadingOverlayService.ativo()).toBeFalse();
    expect(painelGestorService.consultarPendentes).toHaveBeenCalledTimes(2);
  });
});
