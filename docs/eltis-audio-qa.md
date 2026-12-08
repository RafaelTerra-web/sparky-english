# Revisar áudios do Listening

`npm run audit:eltis-audio` verifica os arquivos e destaca relatórios que
precisam de revisão. Antes de liberar uma alteração de áudio, use
`npm run audit:eltis-audio -- --strict-qa`. Nesse modo, corte, omissão,
artefato, número de vozes diferente do roteiro ou relatório ausente/reprovado
também devolvem código de erro. `--strict` continua aceito como sinônimo.

O manifesto atual registra finais suspeitos em `ec-l12-saline-ratio`,
`exchange-orientation` e `ec-x-deadline-ext`, e detectou três vozes em
`ec-l17-debate-schedule`, cujo roteiro prevê duas. Esses registros são
resultados de verificação automática, não confirmação por escuta. Compare
cada clipe sinalizado com seu roteiro em `src/lib/eltis-listening-scripts.ts`
antes de decidir qual precisa ser substituído.

Para gerar um clipe específico, configure `GEMINI_API_KEY` localmente (fora do
Git), instale FFmpeg/ffprobe e rode, por exemplo:

```sh
npm run voice:generate-eltis -- --only=ec-x-deadline-ext --force
```

Duas tentativas rejeitadas deixam o áudio anterior e o manifesto intactos e
fazem o comando sair com erro. Após passar pela verificação, um novo arquivo
recebe um endereço derivado do conteúdo para evitar que o navegador reproduza
uma versão antiga em cache. Arquivos anteriores não são removidos
automaticamente; isso mantém links válidos até uma limpeza deliberada.

A verificação automática não substitui ouvir a última fala e conferir que as
pistas necessárias à resposta continuam no áudio.
