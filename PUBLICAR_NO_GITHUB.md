# Publicar o Portal Demonstrativo no GitHub Pages

## 1. Criar o repositório

No GitHub, crie um repositório chamado, por exemplo, `stg-portal-demo`.

- Pode ser público.
- Não adicione README, `.gitignore` ou licença durante a criação, pois estes arquivos já existem no projeto.

## 2. Enviar os arquivos

Envie todo o conteúdo desta pasta para a branch `main`, inclusive a pasta oculta `.github`.

## 3. Ativar o GitHub Pages

No repositório:

1. Acesse **Settings**.
2. No menu lateral, clique em **Pages**.
3. Em **Build and deployment**, selecione **GitHub Actions** como fonte.

## 4. Acompanhar a publicação

Acesse a aba **Actions** e abra o workflow **Publicar portal demonstrativo**.

Quando o workflow terminar com sucesso, o endereço público aparecerá:

- no próprio workflow; e
- em **Settings → Pages**.

O endereço normalmente terá o formato:

`https://SEU-USUARIO.github.io/stg-portal-demo/`

## Atualizações futuras

Cada alteração enviada para a branch `main` executará uma nova publicação automaticamente.

Para melhorias maiores, recomenda-se criar uma branch separada, testar e depois incorporar a alteração na `main`.
