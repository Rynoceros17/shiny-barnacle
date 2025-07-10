'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getEntries, saveEntries, getFolders } from '@/lib/storage';
import type { Entry, Folder } from '@/lib/types';

const entrySchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  content: z.string().min(1, 'Content cannot be empty.'),
  folderId: z.string().optional(),
});

type EntryFormValues = z.infer<typeof entrySchema>;

export default function EntryPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [entries, setEntries] = useState<Entry[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  
  const entryId = params.slug?.[0];
  const isNewEntry = entryId === 'new';
  const currentEntry = isNewEntry ? null : entries.find((e) => e.id === entryId);

  useEffect(() => {
    setEntries(getEntries());
    setFolders(getFolders());
    setIsMounted(true);
  }, []);
  
  const form = useForm<EntryFormValues>({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: '',
      content: '',
      folderId: '',
    },
  });

  useEffect(() => {
    if (!isMounted) return;

    if (isNewEntry) {
        const preselectedFolderId = searchParams.get('folderId');
        form.reset({
            title: '',
            content: '',
            folderId: preselectedFolderId || '',
        });
    } else if (currentEntry) {
        form.reset({
            title: currentEntry.title,
            content: currentEntry.content,
            folderId: currentEntry.folderId,
        });
    }
  }, [isMounted, isNewEntry, currentEntry, form, searchParams]);


  const onSubmit = (data: EntryFormValues) => {
    let updatedEntries: Entry[];
    if (isNewEntry) {
      const newEntry: Entry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        ...data,
      };
      updatedEntries = [newEntry, ...entries];
      toast({ title: 'Entry created!' });
    } else {
        if (!currentEntry) return;
        const updatedEntry = { ...currentEntry, ...data };
        updatedEntries = entries.map((e) => (e.id === entryId ? updatedEntry : e));
        toast({ title: 'Entry updated!' });
    }
    
    saveEntries(updatedEntries);
    router.push('/dashboard');
  };

  if (!isMounted) {
    return null; // Or a loading skeleton
  }

  if (!isNewEntry && !currentEntry) {
    return (
        <div className="text-center">
            <h2 className="text-2xl font-bold">Entry not found</h2>
            <p className="text-muted-foreground">The entry you are looking for does not exist.</p>
            <Button asChild className="mt-4">
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
    )
  }
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="flex items-center justify-between">
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">{isNewEntry ? 'New Entry' : 'Edit Entry'}</h1>
          <Button type="submit">
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Your entry title..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="folderId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Folder</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a folder (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="">No Folder</SelectItem>
                        {folders.map(folder => (
                            <SelectItem key={folder.id} value={folder.id}>{folder.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Start writing..." {...field} className="min-h-[400px]" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}
