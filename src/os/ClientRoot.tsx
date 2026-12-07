"use client";

import dynamic from "next/dynamic";

// The desktop depends on window size, localStorage and pointer APIs, so it is
// rendered on the client only (avoids hydration mismatches).
const Desktop = dynamic(() => import("./Desktop"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-black" />,
});

export default function ClientRoot() {
  return <Desktop />;
}
