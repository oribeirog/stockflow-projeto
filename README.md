<p align="center">
  <img src="src/assets/brand/menarss-icon-256.png" width="104" alt="Símbolo do MENARSS">
</p>

<h1 align="center">MENARSS · Gestão Comercial</h1>

<p align="center">
  <strong>Seu negócio organizado. Seus dados sob seu controle.</strong><br>
  Vendas, compras, estoque e contas a receber no computador da sua loja.
</p>

<p align="center">
  <img alt="Versão comercial 0.1.3" src="https://img.shields.io/badge/vers%C3%A3o-0.1.3-155EEF">
  <img alt="Windows 10 e 11 x64" src="https://img.shields.io/badge/Windows-10%20%7C%2011%20x64-1359AE">
  <img alt="Operação offline" src="https://img.shields.io/badge/opera%C3%A7%C3%A3o-offline-087F63">
  <br>
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-364764">
  <img alt="Electron 43" src="https://img.shields.io/badge/Electron-43-364764">
  <img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-364764">
  <img alt="SQLite local" src="https://img.shields.io/badge/SQLite-local-364764">
</p>

O **MENARSS** é um aplicativo para comerciantes que administram a loja em um computador Windows. Funciona localmente, inclusive sem internet, e reúne o histórico de cada operação com seus efeitos no estoque e no financeiro.

Em uma venda de **R$ 180,00** com entrada de **R$ 60,00**, por exemplo, a confirmação registra a saída dos produtos e o pagamento. Os **R$ 120,00** restantes aparecem em Contas a receber, distribuídos pelas parcelas combinadas com o cliente. Ao consultar a venda, você pode conferir os recebimentos e o saldo em aberto.

## Rotina da loja

| Área                        | O que você pode fazer                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Painel (Dashboard)**      | Acompanhar faturamento, margem estimada, recebimentos, produtos mais vendidos e alertas de estoque.                                                         |
| **Produtos**                | Organizar marcas e categorias, cadastrar SKU, código de barras e fotos, importar planilhas e exportar o catálogo.                                           |
| **Estoque**                 | Consultar saldos e custo médio, identificar produtos abaixo do mínimo, registrar entradas, saídas, perdas e contagens físicas e conferir o histórico.       |
| **Vendas**                  | Salvar rascunhos, aplicar descontos, confirmar vendas à vista ou a prazo, dividir pagamentos e parcelas, registrar devoluções e cancelar vendas elegíveis.  |
| **Compras**                 | Registrar fornecedores, itens, frete, despesas e pagamentos. A confirmação atualiza o estoque e o custo médio. O histórico reúne a compra e suas correções. |
| **Financeiro**              | Acompanhar vencimentos, registrar recebimentos parciais ou integrais e consultar parcelas, reembolsos e estornos vinculados à venda.                        |
| **Clientes e fornecedores** | Cadastrar contatos e endereços, consultar a situação cadastral e identificar pessoas por CPF, CNPJ numérico ou CNPJ alfanumérico.                           |
| **Relatórios**              | Filtrar por período, cliente, produto ou forma de pagamento, conforme o relatório, e exportar para Excel ou PDF.                                            |
| **Configurações**           | Escolher tema claro ou escuro, configurar a impressão, gerenciar formas de pagamento, fazer e restaurar backups e consultar a licença.                      |

## No balcão

- **Leitor de código de barras.** Leitores USB HID compatíveis enviam o código como um teclado. Nos campos de leitura, o Enter encerra a busca. Para pesquisas parciais, o operador escolhe o produto.
- **Impressora térmica.** É possível visualizar, imprimir e reimprimir comprovantes. A impressão via USB foi testada na POS-58 com bobina de 58 mm. Outros modelos, drivers e larguras de papel exigem conferência no equipamento.
- **Planilhas.** Em Produtos, baixe o modelo, preencha os dados e confira a prévia antes de confirmar a importação. O catálogo aceita XLSX e CSV.

> [!IMPORTANT]
> Os comprovantes de venda são **não fiscais**. O MENARSS não emite NF-e ou NFC-e e não substitui um emissor fiscal.

## Dados e recuperação

As operações do dia a dia usam um banco SQLite no próprio computador. Os dados ficam separados dos arquivos de instalação. A licença comercial também é verificada localmente.

Em **Configurações → Backup e Restauração**, escolha uma pasta de destino, faça uma cópia manual ou configure a rotina automática por dias de uso. Antes de atualizar, conclua um backup e guarde uma cópia em outra unidade.

> [!WARNING]
> **Os backups não são criptografados.** Eles contêm dados pessoais e comerciais. Guarde-os em local protegido e restrinja o acesso aos arquivos.

## Como o aplicativo funciona

```mermaid
flowchart LR
    A["Interface Angular"] --> B["API tipada do preload"]
    B -->|IPC| C["Processo principal do Electron"]
    C --> D[("SQLite")]
    C --> E["Imagens e backups"]
    C --> F["Impressora do Windows"]
```

A interface roda em um processo isolado, sem acesso direto ao Node.js ou ao banco. A camada de comunicação expõe operações específicas. O processo principal valida o remetente e os dados recebidos antes de executar os serviços locais.

| Camada                   | Tecnologias                                                 |
| ------------------------ | ----------------------------------------------------------- |
| Interface                | Angular 22.2.4, TypeScript 6.0.2, RxJS 7.8.2 e SCSS         |
| Aplicativo desktop       | Electron 43.8.6                                             |
| Persistência             | SQLite com better-sqlite3 13.0.3                            |
| Planilhas, imagens e PDF | ExcelJS 4.4.0, Sharp 0.35.5 e geração de PDF pelo Electron  |
| Distribuição             | electron-builder 26.18.1 e instalador NSIS para Windows x64 |

## Desenvolvimento

Use **Windows x64**, **Node.js 26 x64** e **npm**. Em uma cópia nova do repositório, abra o PowerShell na raiz do projeto e execute os comandos abaixo. A instalação das dependências requer internet.

```powershell
npm.cmd ci
npm.cmd run dev
```

O segundo comando inicia o Angular e abre a janela do Electron. O ambiente de desenvolvimento usa um perfil de dados próprio. Para validar alterações, execute `npm.cmd run typecheck`, `npm.cmd run lint` e `npm.cmd run build`.

Consulte o [manifesto do projeto](package.json) para ver os comandos disponíveis e o [histórico técnico](docs/historico-tecnico.md) para conhecer as decisões de implementação e os testes de cada etapa.

## Versão e licenciamento

**MENARSS Gestão Comercial 0.1.3** traz navegação e formulários revisados, filtros mais consistentes e um padrão visual compartilhado pelas 21 tabelas comerciais.

A distribuição é comercial, por instalador Windows, com licença permanente vinculada ao computador. O aplicativo instalado dispensa Node.js e npm. Para atualizar, feche o MENARSS e execute o instalador na mesma conta do Windows, sem desinstalar a versão anterior.

**Todos os direitos reservados.** A consulta pública ao código não concede uma licença de uso ou redistribuição do software.
