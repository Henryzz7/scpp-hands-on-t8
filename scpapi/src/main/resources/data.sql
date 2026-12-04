SET SESSION FOREIGN_KEY_CHECKS = 0;
-- Usuarios
-- Ods
INSERT INTO ods (id_ods, tipo_ods)
VALUES (1, 'Erradicação da Pobreza');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (2, 'Fome Zero');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (3, 'Saúde e Bem-Estar');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (4, 'Educação de Qualidade');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (5, 'Igualdade de Gênero');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (6, 'Água Potável e Saneamento');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (7, 'Energia Limpa e Acessível');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (8, 'Trabalho Decente e Crescimento');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (9, 'Indústria, Inovação e Infraestrutura');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (10, 'Redução das Desigualdades');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (11, 'Cidades e Comunidades Sustentáveis');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (12, 'Consumo e Produção Responsáveis');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (13, 'Ação Contra a Mudança Global do Clima');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (14, 'Vida na Água');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (15, 'Vida Terrestre');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (16, 'Paz, Justiça e Instituições Eficazes');
INSERT INTO ods (id_ods, tipo_ods)
VALUES (17, 'Parcerias e Meios de Implementação');
-- Pessoa 1
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        id_publico_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        1,
        'Aluno',
        'PROPEGBR806645A150BF',
        'aluno@gmail.com',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2005-04-18',
        'EXTERNO',
        'BRASILEIRO',
        'COLABORADOR',
        'DISCENTE',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
INSERT INTO brasileiro (id_usuario, cpf)
VALUES (1, '36125251071');
INSERT INTO matricula (
        id_usuario,
        nivel_curso_matricula,
        nome_curso_matricula,
        faculdade_matricula
    )
VALUES (1, 'GRADUACAO', 'Sistemas', 'IFAC');
-- Pessoa 2
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        id_publico_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        2,
        'coordenador',
        'PROPEGBR803455A150BC',
        'coordenador@gmail.com',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '1998-05-10',
        'EXTERNO',
        'BRASILEIRO',
        'COORDENADOR',
        'DOCENTE',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
INSERT INTO brasileiro (id_usuario, cpf)
VALUES (2, '88653434003');
INSERT INTO matricula (
        id_usuario,
        nivel_curso_matricula,
        nome_curso_matricula,
        faculdade_matricula
    )
VALUES (2, 'GRADUACAO', 'Engenharia', 'UFAC');
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        id_publico_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        101,
        'coordenador2',
        'PROPEGBR802855A150BD',
        'coordenador2@gmail.com',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '1998-05-10',
        'EXTERNO',
        'BRASILEIRO',
        'COORDENADOR',
        'DOCENTE',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
INSERT INTO brasileiro (id_usuario, cpf)
VALUES (101, '88658234903');
INSERT INTO matricula (
        id_usuario,
        nivel_curso_matricula,
        nome_curso_matricula,
        faculdade_matricula
    )
VALUES (101, 'GRADUACAO', 'Engenharia', 'UFAC');
-- Pessoa 3 - PERMANENTE
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        3,
        'Gestor',
        'gestor@gmail.com',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '1990-12-25',
        'EXTERNO',
        'BRASILEIRO',
        'GESTOR',
        'DOCENTE',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Arqueologia e Antropologia Indígena da Amazônia Ocidental
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        4,
        'CAAINAM - Centro de Arqueologia e Antropologia Indígena da Amazônia Ocidental',
        'caainam@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Ciências Biológicas e da Natureza
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        5,
        'CCBN - Centro de Ciências Biológicas e da Natureza',
        'ccbn@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Ciências Exatas e Tecnológicas
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        6,
        'CCET - Centro de Ciências Exatas e Tecnológicas',
        'ccet@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Ciências Jurídicas e Sociais Aplicadas
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        7,
        'CCJSA - Centro de Ciências Jurídicas e Sociais Aplicadas',
        'ccjsa@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Ciências da Saúde e do Desporto
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        8,
        'CCSD - Centro de Ciências da Saúde e do Desporto',
        'ccsd@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro Colaborador em Alimentação e Nutrição Escolar UFAC
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        9,
        'CECANE - Centro Colaborador em Alimentação e Nutrição Escolar UFAC',
        'cecane.nutricao@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Educação e Letras - Campus Floresta
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        10,
        'CEL - Centro de Educação e Letras - Campus Floresta',
        'cel@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Educação, Letras e Artes
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        11,
        'CELA - Centro de Educação, Letras e Artes',
        'cela@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Idiomas da Universidade Federal do Acre (Cursos)
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        12,
        'CentroIdiomas - Centro de Idiomas da Universidade Federal do Acre (Cursos)',
        'centroidiomas.cursos@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Idiomas da Universidade Federal do Acre (Coord.)
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        13,
        'CentroIdiomas - Centro de Idiomas da Universidade Federal do Acre (Coord.)',
        'centroidiomas@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro de Filosofia e Ciências Humanas
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        14,
        'CFCH - Centro de Filosofia e Ciências Humanas',
        'cfch@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Centro MultiDisciplinar - Campus Floresta
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        15,
        'CMULTI - Centro MultiDisciplinar - Campus Floresta',
        'cmulti@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'CENTRO_LOTACAO',
        'CENTRO_LOTACAO',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- Programa de Pos-Graduacao em Ciencia da Computacao da UFAC
INSERT INTO usuario (
        id_usuario,
        nome_usuario,
        email_usuario,
        senha_usuario,
        data_nascimento_usuario,
        relacao_ufac_usuario,
        tipo_nacionalidade_usuario,
        tipo_usuario,
        tipo_vinculo_usuario,
        centro_lotacao_usuario,
        status_usuario,
        possui_deficiencia,
        descricao_deficiencia
    )
VALUES (
        16,
        'PPGCC - Programa de Pós-Graduação em Ciência da Computação',
        'ppgcc@ufac.br',
        '$2a$10$p6ilQVVLuv0Vls6j/U.kvu7gM98Qd62UXM/xgyHUZ2Sh4up8mPQB6',
        '2000-01-01',
        'INTERNO',
        'BRASILEIRO',
        'PROGRAMA_POS',
        'PROGRAMA_POS',
        'CCET - Centro de Ciências Exatas e Tecnológicas',
        'ATIVO',
        'PESSOA_SEM_DEFICIENCIA',
        NULL
    );
-- 1. Inserir o projeto corrigindo o centro_lotacao para o ID do CCJSA (id 7) 
-- e garantindo que o coordenador_id seja o 2.
INSERT INTO projetos (
        id,
        titulo,
        data_inicio,
        data_fim,
        centro_lotacao,
        coordenador_id,
        tipo,
        tipo_financiamento,
        status,
        status_rascunho,
        data_atualizacao,
        inclui_pcd
    )
VALUES (
        16,
        'Web Academy',
        '2005-04-18',
        '2027-05-18',
        'CCET - Centro de Ciências Exatas e Tecnológicas',
        -- Referenciando o id_usuario do Centro de Ciências Jurídicas
        2,
        -- ID do Coordenador 1
        'INSTITUCIONAL',
        'COM_FINANCIAMENTO',
        'AGUARDANDO_VALIDACAO',
        'PUBLICADO',
        NOW(),
        0
    );
-- 2. Inserir os dados de financiamento 
-- CORREÇÃO: O projeto_id deve ser 16 para bater com o INSERT acima.
INSERT INTO com_financiamento (
        id,
        -- No seu diagrama a PK parece ser 'id' que recebe o projeto_id
        agencia_financiadora,
        valor_fomento,
        resumo,
        projeto_id
    )
VALUES (
        16,
        'Motorola',
        4567890.00,
        'O Web Academy é uma iniciativa da Ufac em parceria com a Motorola e Flextronics...',
        16
    );
-- 3. Inserir as palavras-chave do financiamento
-- CORREÇÃO: com_financiamento_id deve ser 16.
INSERT INTO com_financiamento_palavras_chave (
        com_financiamento_id,
        palavra_chave
    )
VALUES (16, 'Desenvolvimento Agil'),
    (16, 'Desenvolvimento Web');
-- 4. Vincular os ODS (Tabela de junção projeto_ods)
-- Certifique-se que essa tabela existe conforme o diagrama (ela é a N:N entre projetos e ods)
INSERT INTO projeto_ods (projeto_id, id_ods)
VALUES (16, 1),
    (16, 2),
    (16, 3);
-- 5. Inserir o membro da equipe (Aluno id 1 no projeto 16)
INSERT INTO membros (
        usuario_id,
        projeto_id,
        funcao,
        -- No diagrama a coluna é 'funcao', você usou 'perfil'
        carga_horaria,
        valor_bolsa
    )
VALUES (
        1,
        16,
        'VOLUNTARIO',
        0.0,
        0.0
    );
-- ==========================================================
-- PROJETO 17: CONCLUÍDO (Pesquisa com Financiamento)
-- ==========================================================
-- 1. Inserir o projeto 17 (Status: CONCLUIDO)
INSERT INTO projetos (
        id,
        titulo,
        data_inicio,
        data_fim,
        centro_lotacao,
        coordenador_id,
        tipo,
        tipo_financiamento,
        status,
        status_rascunho,
        data_atualizacao,
        inclui_pcd
    )
VALUES (
        17,
        'Monitoramento de Fauna Urbana',
        '2023-02-10',
        '2025-02-10',
        'CCBN - Centro de Ciências Biológicas e da Natureza',
        2,
        -- Coordenador 2
        'POS_GRADUACAO',
        'COM_FINANCIAMENTO',
        'CONCLUIDO',
        'PUBLICADO',
        NOW(),
        0
    );
-- 2. Dados de Financiamento (Relação 1:1)
INSERT INTO com_financiamento (
        id,
        agencia_financiadora,
        valor_fomento,
        resumo,
        projeto_id
    )
VALUES (
        17,
        'CNPq',
        85000.00,
        'Estudo concluído sobre o impacto da urbanização na fauna local.',
        17
    );
-- 3. Palavras-chave do financiamento
INSERT INTO com_financiamento_palavras_chave (com_financiamento_id, palavra_chave)
VALUES (17, 'Ecologia'),
    (17, 'Fauna');
-- 4. Vincular ODS (Vida Terrestre)
INSERT INTO projeto_ods (projeto_id, id_ods)
VALUES (17, 15);
-- 5. Inserir membro (ID 2 para a PK de membros)
INSERT INTO membros (
        id,
        usuario_id,
        projeto_id,
        funcao,
        carga_horaria,
        valor_bolsa
    )
VALUES (2, 1, 17, 'BOLSISTA', 20.0, 700.00);
-- ==========================================================
-- PROJETO 18: APROVADO (Extensão sem Financiamento)
-- ==========================================================
-- 1. Inserir o projeto 18 (Status: APROVADO)
INSERT INTO projetos (
        id,
        titulo,
        data_inicio,
        data_fim,
        centro_lotacao,
        coordenador_id,
        tipo,
        tipo_financiamento,
        status,
        status_rascunho,
        data_atualizacao,
        inclui_pcd
    )
VALUES (
        18,
        'Oficinas de Inclusão Digital',
        '2026-03-01',
        '2027-03-30',
        'CELA - Centro de Educação, Letras e Artes',
        2,
        -- Coordenador 1
        'INSTITUCIONAL',
        'SEM_FINANCIAMENTO',
        'APROVADO',
        'PUBLICADO',
        NOW(),
        0
    );
-- 2. Vincular ODS (Educação de Qualidade e Redução de Desigualdades)
INSERT INTO projeto_ods (projeto_id, id_ods)
VALUES (18, 4),
    (18, 10);
-- 3. Inserir membro (ID 3 para a PK de membros)
INSERT INTO membros (
        id,
        usuario_id,
        projeto_id,
        funcao,
        carga_horaria,
        valor_bolsa
    )
VALUES (3, 1, 18, 'VOLUNTARIO', 10.0, 0.0);


-- 1. Inserir o Projeto principal
-- Definimos status como 'AGUARDANDO_VALIDACAO' (ou similar) e status_rascunho como 'RASCUNHO'
INSERT INTO projetos (
    id, 
    titulo, 
    data_inicio, 
    data_fim, 
    centro_lotacao, 
    coordenador_id, 
    tipo, 
    tipo_financiamento, 
    status, 
    status_rascunho, 
    data_atualizacao, 
    inclui_pcd,
    nome_curso_pos -- Campo específico para o tipo POS_GRADUACAO
)
VALUES (
    19, 
    'Análise de Algoritmos em Ambientes Distribuídos', 
    '2026-04-01', 
    '2028-04-01', 
    'CCET - Centro de Ciências Exatas e Tecnológicas', 
    2, -- ID do primeiro coordenador
    'POS_GRADUACAO', 
    'COM_FINANCIAMENTO', 
    'AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA', 
    'RASCUNHO', 
    NOW(), 
    0,
    'Ciência da Computação'
);

-- 2. Inserir os dados de Financiamento (Relação 1:1 com o projeto id 19)
INSERT INTO com_financiamento (
    id, 
    agencia_financiadora, 
    valor_fomento, 
    resumo, 
    projeto_id
)
VALUES (
    19, 
    'CAPES', 
    50000.00, 
    'Pesquisa voltada ao desenvolvimento de novos algoritmos de consenso para sistemas distribuídos.', 
    19
);

-- 3. Inserir Palavras-chave do financiamento
INSERT INTO com_financiamento_palavras_chave (com_financiamento_id, palavra_chave)
VALUES 
    (19, 'Sistemas Distribuídos'),
    (19, 'Algoritmos');

-- 4. Vincular ODS (Indústria, Inovação e Infraestrutura - ID 9)
INSERT INTO projeto_ods (projeto_id, id_ods)
VALUES (19, 9);