/** Section heading in the pixel face, with a small lantern-coloured block */
export default function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="glass-in flex items-center gap-2.5 font-pixel text-[1.375rem] text-ink">
      <span aria-hidden="true" className="size-2 bg-accent" />
      {children}
    </h2>
  );
}
