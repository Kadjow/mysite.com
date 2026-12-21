import { Logo } from "./logo";

/**
 * Splash de abertura, só CSS: aparece na primeira visita da sessão e some sozinha.
 * Quem pede movimento reduzido não a vê (ver globals.css).
 */
export function Splash({ name }: { name: string }) {
  return (
    <div
      aria-hidden="true"
      className="splash fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-bg"
    >
      <Logo className="splash-logo text-7xl sm:text-8xl" />
      <div className="h-0.5 w-30 overflow-hidden rounded-full bg-line">
        <div className="splash-line h-0.5 w-30 bg-ac" />
      </div>
      <p className="splash-logo font-mono text-[13px] text-fg3">{name}</p>
    </div>
  );
}

/** Marca a sessão para não repetir a splash a cada navegação. */
export const splashScript = `try{if(sessionStorage.getItem('dag-splash')){document.documentElement.classList.add('no-splash')}else{sessionStorage.setItem('dag-splash','1')}}catch(e){}`;
