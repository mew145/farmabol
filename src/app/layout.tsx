import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FARMABOL - Inventarios y Ventas",
  description: "Sistema de control de inventarios y ventas - Farmacias Bolivianas Unidas",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
