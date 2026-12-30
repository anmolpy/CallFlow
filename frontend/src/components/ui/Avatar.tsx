const tones = [
  'bg-blue-100 text-blue-800',
  'bg-teal-100 text-teal-800',
  'bg-violet-100 text-violet-800',
  'bg-orange-100 text-orange-800',
  'bg-sky-100 text-sky-800',
];

export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const parts = name.trim().split(/\s+/);
  const initials = parts[0].charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '');
  const color = Array.from(name).reduce((sum, char) => sum + char.charCodeAt(0), 0) % tones.length;
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-full font-bold tracking-tight ${tones[color]} ${large ? 'size-14 text-xl' : 'size-9 text-xs'}`}
    >
      {initials.toUpperCase()}
    </span>
  );
}
