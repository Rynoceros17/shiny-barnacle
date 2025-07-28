import Battlefield from '@/components/battlefield';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-800 p-4">
      <div className="text-center mb-4">
        <h1 className="text-4xl font-bold text-white">Clash Prototype</h1>
        <p className="text-yellow-400">Drag cards onto your side of the field to deploy troops!</p>
      </div>
      <Battlefield />
    </main>
  );
}
