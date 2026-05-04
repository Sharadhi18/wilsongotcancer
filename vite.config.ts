import { useState } from "react";
import HeroLanding from "@/components/HeroLanding";
import Console from "@/components/Console";

export default function Index() {
  const [view, setView] = useState<"landing" | "console" | "demo">("landing");

  if (view === "landing") {
    return (
      <HeroLanding
        onLaunch={() => setView("console")}
        onDemo={() => setView("demo")}
      />
    );
  }
  return <Console onBack={() => setView("landing")} autoDemo={view === "demo"} />;
}
