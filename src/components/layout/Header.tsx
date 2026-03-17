interface HeaderProps {
  title: string;
}

export const Header = ({ title }: HeaderProps) => {
  return (
    <header className="h-16 bg-white border-b border-zinc-200/50 flex items-center px-4 lg:px-8 sticky top-0 z-30">
      {/* Title */}
      <h1 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h1>
    </header>
  );
};
