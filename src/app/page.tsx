
import Battlefield from '@/components/battlefield';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-green-700 p-4">
      {/* Main heading for the game prototype */}
      <h1 className="text-4xl font-bold text-white mb-4">Clash Prototype</h1>
      <Battlefield />
    </main>
  );
}
