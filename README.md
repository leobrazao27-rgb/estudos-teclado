# Estudos de Teclado

App pessoal para planejar e cronometrar estudos de teclado (React + Vite + TypeScript).
Os dados ficam salvos no próprio navegador (localStorage), com backup em JSON em **Ajustes → Backup**.

## Rodar no computador (modo desenvolvimento)

```powershell
npm install
npm run dev
```

Abra http://localhost:5173. O endereço "Network" que aparece no terminal abre o app no celular, se ele estiver no mesmo Wi-Fi.

## Versão para abrir sem o terminal

```powershell
npm run build:arquivo
```

Gera `dist-arquivo/index.html`, um arquivo único que abre com dois cliques no Chrome ou no Edge.
Os dados dessa versão ficam separados dos dados do site. Para levar dados de uma versão para a outra, use o backup.

## Publicar (GitHub Pages)

A cada `git push` na branch `main`, o GitHub gera o site sozinho (`.github/workflows/deploy.yml`).
O link fica assim: `https://SEU-USUARIO.github.io/estudos-teclado/`

No iPhone: abra o link no Safari, toque em Compartilhar e depois em **Adicionar à Tela de Início**.

## Estrutura

```
src/
  types.ts              modelos de dados
  store/                dados (localStorage), backup, motor do cronômetro
  lib/                  sessão (tempo pelo relógio real), áudio, metrônomo, estatísticas
  pages/                Hoje, Semana, Progresso, Repertório, Ajustes, Áreas
  components/           editor de blocos, metrônomo, ícones
public/                 ícones, manifest e service worker (funciona offline)
```
