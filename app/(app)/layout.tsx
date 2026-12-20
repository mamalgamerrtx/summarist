import AppShell from "@/components/layout/AppShell";

// Every page inside app/(app)/ gets the sidebar and search bar.
// The home page (/) and /choose-plan live outside this folder, so they don't.
// The "(app)" folder name is a route group: it doesn't appear in the URL.
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
