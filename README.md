# SCPP (Sistema de Controle de Projetos de Pesquisa)

Sistema web para controle e acompanhamento de projetos de pesquisa da Pró-Reitoria de Pesquisa e Pós-Graduação da UFAC. Projeto final do Hands On da Turma 8 - Equipe EDGE.

## ✨ Principais funcionalidades

- Criação e envio de projetos de pesquisa
- Gerenciamento e compartilhamento de documentos entre usuários
- Acompanhamento de trâmites dos projetos

## 🛠️ Tecnologias

### Back-end

- Java 17
- Spring Boot
- MySQL

### Front-end

- Angular 19
- TypeScript
- Node.js 22

## ▶️ Executar com Docker Compose

Com o Docker instalado, inicie o banco de dados, a API e o frontend na raiz do projeto:

```bash
docker compose up --build
```

Após a inicialização, acesse o sistema em [http://localhost:8080](http://localhost:8080). A API fica disponível em [http://localhost:9000](http://localhost:9000). O primeiro início pode levar alguns minutos enquanto as imagens são construídas e o banco é inicializado.

Para parar os serviços, use `Ctrl+C` e depois:

```bash
docker compose down
```

Os dados do MySQL são mantidos no volume `mysql_data`. Para apagar o banco local e recriá-lo na próxima inicialização, execute `docker compose down -v`.

Alguns usuários para testes:

- coordenador@gmail.com
- gestor@gmail.com
- aluno@gmail.com

A senha é igual para todos os usuários: 123456

## 👥 Time

| Nome | GitHub |
| ---- | ------ |
| Luis Henrique | [@Henryzz7](https://github.com/Henryzz7) |
| Nicolas | [@ico-bot](https://github.com/ico-bot) |
| Clara Serena | [@ClaraSerena](https://github.com/ClaraSerena) |
| Hilquias | [@Hilquias01](https://github.com/Hilquias01 ) |
| Elton | [@eltonmobarbosa](https://github.com/eltonmobarbosa) |
| Vítor Gabriel | [@vitor-gblop](https://github.com/vitor-gblop) |
