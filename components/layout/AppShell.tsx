"use client";

import { useState } from "react";
import SearchBar from "./SearchBar";
import Sidebar from "./Sidebar";

// Holds the one piece of state the sidebar and search bar share: whether
// the sidebar is open on mobile (the search bar has the menu button).
export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app__wrapper">
        <SearchBar onMenuClick={() => setSidebarOpen(true)} />
        <main>{children}</main>
      </div>
    </>
  );
}
