import Navbar from '@/components/Navbar';
import MusicGenerator from '@/components/MusicGenerator';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <MusicGenerator />
    </main>
  );
}
