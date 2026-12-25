# Currículo

Duas versões na identidade dag., mantidas pelo agente `curriculo-dag`:

| Fonte | PDF publicado | Usado quando |
| --- | --- | --- |
| `curriculo.html` (PT) | `public/diogo-arthur-gulhak-curriculo.pdf` | site em português |
| `resume-en.html` (EN) | `public/diogo-arthur-gulhak-resume.pdf` | site em inglês |

Para gerar de novo depois de editar (a partir desta pasta, com `node_modules` instalado):

```bash
google-chrome --headless=new --allow-file-access-from-files --no-pdf-header-footer \
  --print-to-pdf=../../public/diogo-arthur-gulhak-curriculo.pdf curriculo.html
google-chrome --headless=new --allow-file-access-from-files --no-pdf-header-footer \
  --print-to-pdf=../../public/diogo-arthur-gulhak-resume.pdf resume-en.html
```
