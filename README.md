# FORMA

**A luz muda tudo. A forma, você escolhe.**

Estúdio interativo de design de produto criado por Lucas Amorim. Configure uma luminária em 3D, explore sua construção e compartilhe sua combinação.

[Abrir o estúdio](https://lucasamr23.github.io/Forma/)

![FORMA — estúdio de produto](docs/images/desktop.png)

## O que você pode fazer

- Explorar três silhuetas: **Domo**, **Prisma** e **Órbis**.
- Combinar cinco cores com acabamentos fosco e metalizado.
- Acender e apagar a luminária, mudar intensidade e temperatura visual da luz.
- Alternar entre dia e noite, orbitar o modelo, aproximar, ver de frente ou em detalhe.
- Separar cúpula, haste e base para observar a construção.
- Entrar em modo imersivo, ativar rotação ou exportar a cena em PNG.
- Guardar até 20 configurações no navegador.
- Compartilhar um link que reproduz os parâmetros da peça.
- Exportar uma ficha JSON com a configuração.

**Projeto conceitual:** não existe compra, cobrança, produto físico disponível ou simulação fotométrica. Dimensões, temperatura e materiais são propostas visuais de design. A coleção fica somente no `localStorage` deste navegador; limpar os dados do site apaga as peças. O link compartilhado inclui apenas os parâmetros selecionados, sem a coleção ou nome salvo.

## Executar

Use Node.js 24 e npm:

```sh
npm ci
npm run dev
```

Abra o endereço informado pelo Vite. No PowerShell, use `npm.cmd` se `npm.ps1` estiver bloqueado.

Para uma compilação de produção:

```sh
npm run build
npm run preview
```

## Testes

```sh
npx playwright install chromium
npm test
```

No Windows, também é possível usar o Edge instalado:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'msedge'
npm.cmd test
```

Playwright verifica edição, cena sem erros gráficos, modo noturno, vista de componentes, imersão, download PNG, persistência, exclusão, links compartilhados, exportação JSON, dados inválidos, layout mobile e alternativa sem WebGL. O workflow Quality executa build e testes no Chromium em Linux.

## Como foi construído

React e TypeScript organizam o configurador. Three.js renderiza os modelos, construídos com geometria procedural: superfícies de revolução, esferas, cilindros e tubos. Não há modelos 3D ou texturas de terceiros.

A iluminação usa materiais PBR, ambiente gerado por `RoomEnvironment`, sombras e difusores emissivos. A cena renderiza quando algo muda, ou durante animação e movimentação da câmera; fica inativa em abas ocultas. Recursos gráficos são descartados ao desmontar. A prévia simplificada mantém os controles disponíveis quando WebGL 2 não existe.

| Arquivo | Responsabilidade |
| --- | --- |
| `src/Scene.tsx` | Modelagem, luz, materiais, câmera, animação e descarte |
| `src/App.tsx` | Configurador, coleção, compartilhamento e exportação |
| `src/design.ts` | Catálogo, tipos, validação e leitura de dados |
| `src/styles.css` | Design responsivo, estados e modo imersivo |
| `e2e/product.spec.ts` | Verificação dos fluxos reais |

A tipografia é carregada do Google Fonts, com fontes locais de reserva. Configurações são validadas antes de entrar no renderizador. Nenhum backend ou credencial é necessário.

## Publicação

O workflow `Publish GitHub Pages` publica `dist` após push em `main`. Pages deve usar **GitHub Actions** como origem. `base: './'` permite servir no subdiretório `/Forma/`.

Para reproduzir as capturas, rode Vite na porta 4189 e execute `node scripts/capture.mjs`. O script respeita `PLAYWRIGHT_CHANNEL`.

![Visualização noturna](docs/images/night.png)

## Próximas evoluções

- Importar fichas JSON e adicionar desfazer/refazer.
- Ambientes arquitetônicos e materiais com mapas de textura.
- Comparação lado a lado de duas configurações.
- Medição em celulares reais e revisão de acessibilidade com usuários.

Essas evoluções são ideias documentadas, não funcionalidades já disponíveis.
