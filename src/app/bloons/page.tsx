
import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function BloonsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <h1 className="text-4xl font-bold mb-4">Bloons TD MVP</h1>
      <p className="mb-8">This is the placeholder for the Bloons TD game.</p>
      <Link href="/" passHref>
        <Button>Back to Clash Prototype</Button>
      </Link>
    </div>
  );
}
