# Currículo

Fonte do PDF em `public/diogo-arthur-gulhak-curriculo.pdf`, na identidade dag.

Para gerar de novo depois de editar `curriculo.html` (a partir desta pasta, com `node_modules` instalado):

```bash
google-chrome --headless=new --allow-file-access-from-files --no-pdf-header-footer \
  --print-to-pdf=../../public/diogo-arthur-gulhak-curriculo.pdf curriculo.html
```
