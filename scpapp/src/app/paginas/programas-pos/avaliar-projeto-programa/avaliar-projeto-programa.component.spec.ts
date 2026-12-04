import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { ConfirmacaoService } from '../../compartilhado/modal-confirmacao/confirmacao.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, ETipoProjeto } from '../../compartilhado/projetos/projetos';
import { AvaliarProjetoProgramaComponent } from './avaliar-projeto-programa.component';

describe('AvaliarProjetoProgramaComponent', () => {
  let component: AvaliarProjetoProgramaComponent;
  let fixture: ComponentFixture<AvaliarProjetoProgramaComponent>;
  let projetoService: jasmine.SpyObj<ProjetoService>;
  let feedback: { aviso: jasmine.Spy; erro: jasmine.Spy; sucesso: jasmine.Spy };

  beforeEach(async () => {
    projetoService = jasmine.createSpyObj<ProjetoService>('ProjetoService', [
      'consultarPorId',
      'avaliar',
      'anexarAtaCentro'
    ]);

    feedback = {
      aviso: jasmine.createSpy('aviso'),
      erro: jasmine.createSpy('erro'),
      sucesso: jasmine.createSpy('sucesso')
    };

    projetoService.consultarPorId.and.returnValue(
      of({
        id: 1,
        titulo: 'Projeto Teste',
        dataInicio: '2026-01-01',
        dataFim: '2026-12-31',
        centroLotacao: 'Centro Teste',
        coordenadorId: 8,
        tipo: ETipoProjeto.POS_GRADUACAO,
        tipoFinanciamento: null,
        programaPos: 'Programa Teste',
        status: EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA,
        incluiPcd: false
      } as any)
    );
    projetoService.avaliar.and.returnValue(of(void 0));
    projetoService.anexarAtaCentro.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [AvaliarProjetoProgramaComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => '1'
              }
            }
          }
        },
        {
          provide: ProjetoService,
          useValue: projetoService
        },
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false)
          }
        },
        {
          provide: LoadingOverlayService,
          useValue: {
            acompanhar: <T>(fonte$: T) => fonte$,
            ativo: signal(false)
          }
        },
        {
          provide: FeedbackVisualService,
          useValue: feedback
        },
        {
          provide: ConfirmacaoService,
          useValue: {
            confirmar: () => Promise.resolve(true),
            solicitarMotivo: () => Promise.resolve('motivo')
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AvaliarProjetoProgramaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve habilitar aprovação apenas com método e documento', () => {
    expect(component.podeAprovar).toBeFalse();

    component.metodoAprovacao = 'CONSELHO';
    expect(component.podeAprovar).toBeFalse();

    component.selecionarArquivo({
      target: {
        files: [new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' })]
      }
    } as unknown as Event);

    expect(component.podeAprovar).toBeTrue();
  });

  it('deve rejeitar arquivo que não seja PDF', () => {
    component.selecionarArquivo({
      target: {
        value: 'caminho-invalido',
        files: [new File(['conteudo'], 'imagem.png', { type: 'image/png' })]
      }
    } as unknown as Event);

    expect(component.arquivoSelecionado).toBeNull();
    expect(component.nomeArquivoSelecionado).toBe('');
    expect(feedback.aviso).toHaveBeenCalledWith('Envie somente arquivos PDF.');
  });
});
