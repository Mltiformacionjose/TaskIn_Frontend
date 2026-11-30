import type { ReactNode } from "react";

type PageHeaderProps = {
  /** Migas de pan o antetítulo, encima del título. */
  eyebrow?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Botones o etiquetas a la derecha. */
  actions?: ReactNode;
};

/** Encabezado de las pantallas con sesión. */
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    // Si los botones no caben junto al título, bajan a la línea siguiente en vez de estrecharlo.
    <header className="mb-7 flex flex-wrap items-start justify-between gap-x-5 gap-y-4">
      <div className="min-w-0 flex-[1_1_20rem]">
        {eyebrow && (
          <div className="mb-2.5 text-xs font-extrabold tracking-[0.09em] text-accent-text uppercase">{eyebrow}</div>
        )}
        <h1 className="mb-2 text-2xl leading-tight font-bold tracking-[-0.03em] md:text-[29px]">{title}</h1>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {actions}
    </header>
  );
}
