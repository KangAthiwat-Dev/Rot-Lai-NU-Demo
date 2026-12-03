import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rot Lai NU · แผนที่จำลอง",
  description: "เดโมแผนที่เส้นทาง สภาพจราจร และไฟส่องสว่างภายในมหาวิทยาลัยนเรศวร",
  icons: { icon: "/elephant.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="th"><body>{children}</body></html>;
}
