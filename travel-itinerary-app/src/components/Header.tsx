import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import HeaderClient from "./HeaderClient";

export default async function Header() {
  const session = await getServerSession(authOptions);

  // Safely extract name with fallback
  const name = session?.user?.name ?? null;

  return (
    <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/5 bg-white/5 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <HeaderClient session={session} name={name} />
      </div>
    </header>
  );
}
