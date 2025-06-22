import Header from "@/components/ui/Header/Header";
import { Outlet } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-primary-gradient">
      <Header />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
