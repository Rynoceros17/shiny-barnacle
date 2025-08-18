"use client";

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  const router = useRouter();
  const [canvasId, setCanvasId] = useState('');

  const createNewCanvas = () => {
    const newId = Math.random().toString(36).substring(2, 11);
    router.push(`/whiteboard/${newId}`);
  };

  const joinCanvas = () => {
    if (canvasId.trim()) {
      router.push(`/whiteboard/${canvasId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-[var(--panel)] border-[var(--border-color)]">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white">Infinite Canvas</CardTitle>
          <CardDescription className="text-[var(--muted)]">
            Create a new canvas to start drawing or join an existing one to collaborate with others in real-time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={createNewCanvas} className="w-full bg-[var(--accent)] hover:bg-blue-500 text-white font-bold">
            Create a New Canvas
          </Button>
          <div className="flex items-center space-x-2">
            <hr className="flex-grow border-t border-[var(--border-color)]" />
            <span className="text-[var(--muted)] text-sm">OR</span>
            <hr className="flex-grow border-t border-[var(--border-color)]" />
          </div>
          <div className="space-y-2">
            <Input
              type="text"
              value={canvasId}
              onChange={(e) => setCanvasId(e.target.value)}
              placeholder="Enter Canvas ID to join..."
              className="bg-white/5 border-[var(--border-color)] text-white placeholder:text-[var(--muted)]"
            />
            <Button onClick={joinCanvas} variant="outline" className="w-full text-white border-[var(--border-color)] hover:bg-white/10">
              Join Canvas
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
