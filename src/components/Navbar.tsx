"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface Props {
  nombre: string;
  rol: "ADMIN" | "VENDEDOR";
}

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/ventas", label: "Ventas" },
  { href: "/productos", label: "Productos", soloAdmin: true },
];

export default function Navbar({ nombre, rol }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <nav className="bg-brand-dark text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <span className="text-lg font-bold tracking-tight">FARMABOL</span>
          <div className="flex gap-1">
            {LINKS.filter((l) => !l.soloAdmin || rol === "ADMIN").map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded px-3 py-1 text-sm transition ${
                  pathname === l.href
                    ? "bg-white/20 font-semibold"
                    : "hover:bg-white/10"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="opacity-90">
            {nombre} · <span className="font-semibold">{rol}</span>
          </span>
          <button
            onClick={logout}
            className="rounded bg-white/15 px-3 py-1 hover:bg-white/25"
          >
            Salir
          </button>
        </div>
      </div>
    </nav>
  );
}
