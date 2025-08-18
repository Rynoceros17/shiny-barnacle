"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import Image from "next/image";

interface DreamEntry {
  id: number;
  text: string;
  imageUrl: string;
  imageHint: string;
}

const initialEntries: DreamEntry[] = [
  {
    id: 1,
    text: "A serene forest with a glowing river running through it, under a starry night sky.",
    imageUrl: "https://placehold.co/400x600.png",
    imageHint: "forest river",
  },
  {
    id: 2,
    text: "A cityscape of floating islands connected by bridges made of light.",
    imageUrl: "https://placehold.co/400x400.png",
    imageHint: "floating islands",
  },
  {
    id: 3,
    text: "An astronaut discovering a garden of crystal flowers on a distant moon.",
    imageUrl: "https://placehold.co/400x500.png",
    imageHint: "astronaut space",
  },
  {
    id: 4,
    text: "A library where the books fly like birds between towering shelves.",
    imageUrl: "https://placehold.co/400x450.png",
    imageHint: "library books",
  },
  {
    id: 5,
    text: "A cozy cabin in the mountains during a gentle snowfall, with smoke rising from the chimney.",
    imageUrl: "https://placehold.co/400x550.png",
    imageHint: "cabin snow",
  },
  {
    id: 6,
    text: "A giant, friendly whale swimming through the clouds with a city on its back.",
    imageUrl: "https://placehold.co/400x420.png",
    imageHint: "whale city",
  },
];

export default function DreamJournalPage() {
  const [dream, setDream] = useState("");
  const [entries, setEntries] = useState<DreamEntry[]>(initialEntries);
  const [isLoading, setIsLoading] = useState(false);

  const handleVisualize = () => {
    if (!dream.trim()) return;
    // Placeholder for AI generation
    console.log("Visualizing dream:", dream);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-5xl items-center justify-between">
          <h1 className="text-2xl font-bold font-serif text-gray-800 dark:text-gray-100">
            Dream Journal
          </h1>
          <p className="text-sm text-gray-500">Visualize your thoughts with AI</p>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto py-8 px-4">
        <div className="mb-12">
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <h2 className="text-xl font-serif mb-4">What did you dream of?</h2>
              <Textarea
                placeholder="Describe a dream, a thought, or an idea..."
                value={dream}
                onChange={(e) => setDream(e.target.value)}
                className="min-h-[120px] text-base"
              />
              <div className="flex justify-end mt-4">
                <Button
                  onClick={handleVisualize}
                  disabled={isLoading || !dream.trim()}
                  size="lg"
                >
                  <Sparkles className="mr-2" />
                  {isLoading ? "Visualizing..." : "Visualize"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-3xl font-serif text-center mb-8">Dream Gallery</h2>
          <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="break-inside-avoid">
                <Card className="overflow-hidden group hover:shadow-xl transition-shadow duration-300">
                  <CardContent className="p-0">
                    <Image
                      src={entry.imageUrl}
                      alt={entry.text}
                      width={400}
                      height={600}
                      className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
                      data-ai-hint={entry.imageHint}
                    />
                    <div className="p-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {entry.text}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </main>
      
      <footer className="py-6 border-t mt-12">
        <div className="container text-center text-sm text-gray-500">
          Powered by AI & Imagination
        </div>
      </footer>
    </div>
  );
}
