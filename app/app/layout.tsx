import { logout } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { Logo } from "@/components/Logo";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <header className="border-b border-line bg-sheet">
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <Logo href="/app" />
          <div className="flex items-center gap-3 text-sm">
            <span className="text-right leading-tight">
              <span className="block font-semibold">{user.name}</span>
              <span className="block text-soft">{user.role === "teacher" ? "Учитель" : "Ученик"}</span>
            </span>
            <form action={logout}>
              <button className="btn-quiet">Выйти</button>
            </form>
          </div>
        </div>
      </header>
      <main className="wrap flex-1 py-8">{children}</main>
    </>
  );
}
