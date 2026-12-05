"use client";

import dynamic from "next/dynamic";

const IslandApp = dynamic(() => import("./IslandApp"), {
  ssr: false,
  loading: () => (
    <div role="status" style={{ padding: "5rem 1.5rem", textAlign: "center", color: "var(--foreground)" }}>
      Rozsvěcujeme lucerny na ostrově…
    </div>
  ),
});

export function IslandLoader({ userKey, serverPersistence }: { userKey: string; serverPersistence: boolean }) {
  return <IslandApp userKey={userKey} serverPersistence={serverPersistence} />;
}
