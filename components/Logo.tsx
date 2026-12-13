import Link from "next/link";

export function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className="font-serif text-2xl font-semibold" aria-label="en. На главную">
      <span className="mark">en.</span>
    </Link>
  );
}
