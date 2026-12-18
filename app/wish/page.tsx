import type { Metadata } from "next";
import WishDesk from "@/components/WishDesk";

export const metadata: Metadata = {
  title: "Your wish",
};

export default function WishPage() {
  return <WishDesk />;
}
