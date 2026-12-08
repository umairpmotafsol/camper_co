import { SiteHeader } from "@/components/SiteHeader";

/** Every page except the home page: the same header bar, sitting on cream. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
