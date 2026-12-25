# TaskFlow – QA Lab

Aplicação web didática para praticar testes manuais e automação E2E com Playwright.

## Requisitos
- Node.js não é obrigatório para executar a aplicação.
- Python 3 (ou qualquer servidor HTTP estático).
- Node.js e npm são necessários para instalar/executar o Playwright no projeto de testes.

## Executar a aplicação
Na pasta do projeto, execute:

```bash
python -m http.server 4173
```

Acesse: http://localhost:4173

No Windows, se `python` não funcionar, tente `py -m http.server 4173`.

## Credenciais de demonstração
- E-mail: `qa@taskflow.dev`
- Senha: `Playwright123!`

## Funcionalidades
- Login e logout com validação.
- Dashboard com indicadores.
- CRUD de tarefas.
- Validação de título mínimo de 3 caracteres.
- Bloqueio de títulos duplicados (case-insensitive).
- Filtros por status e prioridade.
- Pesquisa por título/descrição.
- Paginação de 5 tarefas.
- Confirmação antes da exclusão.
- Persistência local via `localStorage`.
- Sessão de demonstração via `sessionStorage`.

## Falhas controladas para testar
No dashboard, abra **Ferramentas para prática de QA**:
- **Simular indisponibilidade**: a próxima tentativa de carregar tarefas exibe um estado de erro.
- **Simular carregamento lento**: mostra o estado de carregamento por aproximadamente 2 segundos.
- **Restaurar dados**: volta aos dados iniciais e desativa as simulações.

## Ideias de cenários para automação
1. Login com credenciais válidas.
2. Login com senha inválida.
3. Login com campos vazios.
4. Bloqueio de acesso ao dashboard sem sessão.
5. Criar tarefa válida.
6. Impedir título com menos de 3 caracteres.
7. Impedir tarefa duplicada.
8. Editar título e status.
9. Cancelar exclusão.
10. Confirmar exclusão.
11. Combinar filtros de status e prioridade.
12. Pesquisar por parte do título.
13. Navegar entre páginas.
14. Exibir erro de carregamento e recuperar com nova tentativa.
15. Exibir indicador de carregamento durante operação lenta.

## Observações importantes
Este é um laboratório front-end, não um sistema de produção. A autenticação é simulada no navegador, sem API, banco de dados ou segurança real. Os dados ficam no navegador em que a aplicação foi aberta. Para praticar integração com APIs, uma próxima evolução pode adicionar backend REST e cenários de falha HTTP.

## Sugestão de organização dos testes
Mantenha os testes Playwright em um repositório separado, por exemplo `taskflow-playwright-tests`, e configure `baseURL` como `http://localhost:4173`. Prefira locators acessíveis (`getByRole`, `getByLabel`, `getByPlaceholder`) e assertions que aguardem o estado esperado.
