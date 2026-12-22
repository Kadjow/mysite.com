import { cn } from "@/lib/utils";

type DemoFrameProps = {
  src: string;
  title: string;
  device: "phone" | "browser";
};

/** Moldura das demos ao vivo: janela de navegador ou celular, sempre com a identidade dag. ao redor. */
export function DemoFrame({ src, title, device }: DemoFrameProps) {
  if (device === "phone") {
    return (
      <div className="mx-auto h-[680px] w-[340px] max-w-full shrink-0 overflow-hidden rounded-[44px] border-[10px] border-bg bg-bg outline outline-1 outline-line">
        <iframe src={src} title={title} loading="lazy" className="size-full border-0" />
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-line bg-bg">
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
      </div>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        className={cn("block h-[560px] w-full border-0 md:h-[640px]")}
      />
    </div>
  );
}
