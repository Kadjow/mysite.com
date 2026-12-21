import Script from "next/script";

import { analytics } from "@/data/analytics";

/**
 * Google Tag Manager com Consent Mode v2.
 * Tudo começa negado; só a escolha "Aceitar" (guardada no navegador) libera os cookies de análise.
 * Publicidade fica sempre negada.
 */
export function GoogleTagManager() {
  const id = analytics.gtmId;
  if (!id) return null;

  const consent = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
try{if(localStorage.getItem('${analytics.consentKey}')==='granted'){gtag('consent','update',{analytics_storage:'granted'});}}catch(e){}
`;
  const loader = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`;

  return (
    <>
      {/* No App Router, beforeInteractive é suportado no layout raiz, que é onde este componente é usado. */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
      <Script id="gtm-consent" strategy="beforeInteractive">
        {consent}
      </Script>
      <Script id="gtm" strategy="afterInteractive">
        {loader}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${id}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}
