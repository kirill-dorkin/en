import { Logo } from "./Logo";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-8">
      <Logo href="/" />
      <h1 className="title mt-8 mb-6">{title}</h1>
      {children}
    </main>
  );
}
