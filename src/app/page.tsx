import InternshipZone from "@/components/zones/InternshipZone";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-950 text-zinc-50">
      <header className="border-b border-zinc-800 px-6 py-4">
        <h1 className="text-2xl font-bold">Nexus</h1>
      </header>
      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InternshipZone />
        </div>
      </main>
    </div>
  );
}
