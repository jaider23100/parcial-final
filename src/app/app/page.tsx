import type { Metadata } from "next";
import "@/styles/app.css";
import { Terminal } from "@/components/app/terminal";

export const metadata: Metadata = {
  title: "LaCASA — siempre gana",
};

export default function AppPage() {
  return <Terminal />;
}
