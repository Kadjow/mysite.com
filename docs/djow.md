# Djow (`/projetos/djow`)

Página estática com o instalador do Windows, em `public/projetos/djow/`. Ela não é editada aqui: vem de `Kadjow/voz-flutuante`, pasta `site/`.

Para atualizar a página ou publicar uma versão nova:

```bash
cd voz-flutuante
git fetch origin instalador
git show origin/instalador:djow-instalador.exe > /tmp/djow-instalador.exe
site/publicar.sh ../mysite.com /tmp/djow-instalador.exe
```

Depois, envie o `main` deste repositório: a Vercel publica.
