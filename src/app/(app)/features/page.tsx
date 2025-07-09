"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';
import { PlusCircle, Smile, Meh, Frown, BookDashed } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import type { JournalEntry, Mood } from "@/lib/types";

// This would normally be in its own file (e.g., src/lib/storage.ts)
const getEntries = (): JournalEntry[] => {
  if (typeof window === "undefined") return [];
  const entries = localStorage.getItem("journalEntries");
  return entries ? JSON.parse(entries) : [];
};

const moodIcons: Record<Mood, React.ReactNode> = {
  happy: <Smile className="h-5 w-5 text-green-500" />,
  neutral: <Meh className="h-5 w-5 text-yellow-500" />,
  sad: <Frown className="h-5 w-5 text-blue-500" />,
};

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    setEntries(getEntries());
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Journal</h1>
          <p className="text-muted-foreground">A collection of your thoughts and memories.</p>
        </div>
        <Button asChild>
          <Link href="/ab-testing">
            <PlusCircle className="mr-2" />
            New Entry
          </Link>
        </Button>
      </div>
      
      {entries.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-lg">
            <BookDashed className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No entries yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Your journal is waiting for its first story.</p>
            <Button asChild className="mt-6">
                <Link href="/ab-testing">
                    <PlusCircle className="mr-2" />
                    Write your first entry
                </Link>
            </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <Card key={entry.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-xl">{entry.title}</CardTitle>
                    {moodIcons[entry.mood]}
                </div>
                <CardDescription>
                  {formatDistanceToNow(new Date(entry.date), { addSuffix: true })}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                 <div
                    className="text-sm text-muted-foreground line-clamp-4"
                    dangerouslySetInnerHTML={{ __html: entry.content }}
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    {entry.tags.map(tag => (
                        <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
