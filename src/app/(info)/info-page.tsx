import type { ReactNode } from "react";

/** Cabecera común de las páginas informativas, con el aviso de que son orientativas. */
export function InfoPage({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article className="text-[15px] leading-relaxed">
      <p className="text-xs font-extrabold tracking-[0.09em] text-accent-text uppercase">Información</p>
      <h1 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.03em] sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted">Última actualización: {updated}</p>
      <div className="mt-6 rounded-panel border border-warning/40 bg-warning-soft px-4 py-3 text-sm">{intro}</div>
      <div className="mt-8 flex flex-col gap-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:text-muted [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-muted">
        {children}
      </div>
    </article>
  );
}
