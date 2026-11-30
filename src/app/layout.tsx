import type { Metadata } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { connection } from "next/server";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const martianMono = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "LaCASA — La casa siempre gana. Ponte de su lado.",
  description:
    "Mira las probabilidades y la ventaja de cada mercado antes de apostar. No promete ganar: enseña a leer los números.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // La política de seguridad (CSP) usa un nonce nuevo en cada visita, así que
  // las páginas se generan al pedirlas, no al compilar.
  await connection();
  return (
    <html lang="es" className={`${archivo.variable} ${martianMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
