import type { Metadata } from "next";
import HomePage from "../HomePage";

export const metadata: Metadata = {
  title: "Qexed Official Site",
  description: "Official documentation for the Rust-based Minecraft Java Edition server project.",
  alternates: {
    canonical: "https://doc.qexed.com/en",
  },
};

export default function EnglishHome() {
  return <HomePage locale="en" />;
}
