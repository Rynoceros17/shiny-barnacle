'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Folder as FolderIcon,
  FileText,
  PlusCircle,
  MoreHorizontal,
  Trash2,
  Edit,
  FilePlus,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getFolders, saveFolders, getEntries, saveEntries } from '@/lib/storage';
import type { Folder, Entry } from '@/lib/types';
import { format } from 'date-fns';

export default function DashboardPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setFolders(getFolders());
    setEntries(getEntries());
    setIsMounted(true);
  }, []);

  const handleCreateFolder = (folderName: string) => {
    if (!folderName.trim()) {
      toast({ title: 'Folder name cannot be empty', variant: 'destructive' });
      return;
    }
    const newFolder: Folder = { id: crypto.randomUUID(), name: folderName.trim() };
    const updatedFolders = [...folders, newFolder];
    setFolders(updatedFolders);
    saveFolders(updatedFolders);
    toast({ title: `Folder "${newFolder.name}" created` });
  };

  const handleDeleteFolder = (folderId: string) => {
    const folderToDelete = folders.find((f) => f.id === folderId);
    if (!folderToDelete) return;

    if (!confirm(`Are you sure you want to delete "${folderToDelete.name}" and all its entries?`)) {
        return;
    }

    const updatedFolders = folders.filter((f) => f.id !== folderId);
    setFolders(updatedFolders);
    saveFolders(updatedFolders);

    const updatedEntries = entries.filter((e) => e.folderId !== folderId);
    setEntries(updatedEntries);
    saveEntries(updatedEntries);
    
    toast({ title: `Folder "${folderToDelete.name}" deleted`, variant: 'destructive' });
  };

   const handleDeleteEntry = (entryId: string) => {
    const entryToDelete = entries.find((e) => e.id === entryId);
    if (!entryToDelete) return;

    if (!confirm(`Are you sure you want to delete "${entryToDelete.title}"?`)) {
      return;
    }

    const updatedEntries = entries.filter((e) => e.id !== entryId);
    setEntries(updatedEntries);
    saveEntries(updatedEntries);
    toast({ title: 'Entry deleted', variant: 'destructive' });
  };

  if (!isMounted) {
    return null; // or a loading skeleton
  }

  const entriesWithoutFolder = entries.filter(e => !folders.some(f => f.id === e.folderId));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <FolderDialog onConfirm={handleCreateFolder}>
            <Button>
                <PlusCircle className="mr-2" />
                New Folder
            </Button>
        </FolderDialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {folders.map((folder) => {
          const folderEntries = entries.filter((e) => e.folderId === folder.id);
          return (
            <Card key={folder.id} className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                    <FolderIcon className="h-6 w-6 text-primary" />
                    <CardTitle className="text-xl">{folder.name}</CardTitle>
                </div>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => router.push(`/entry/new?folderId=${folder.id}`)}>
                        <FilePlus className="mr-2 h-4 w-4" />
                        New Entry
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleDeleteFolder(folder.id)} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Folder
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
              </CardHeader>
              <CardContent className="flex-grow">
                {folderEntries.length > 0 ? (
                  <ul className="space-y-2">
                    {folderEntries.slice(0, 3).map((entry) => (
                      <li key={entry.id} className="flex items-center justify-between text-sm">
                        <Link href={`/entry/${entry.id}`} className="hover:underline truncate pr-2">
                           {entry.title}
                        </Link>
                        <span className="text-muted-foreground flex-shrink-0">
                            {format(new Date(entry.createdAt), 'MMM d')}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No entries yet.</p>
                )}
                {folderEntries.length > 3 && (
                   <p className="text-sm text-muted-foreground mt-2">
                      + {folderEntries.length - 3} more...
                    </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

       {(entriesWithoutFolder.length > 0) && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Uncategorized Entries</h2>
          <div className="grid gap-4">
            {entriesWithoutFolder.map((entry) => (
              <Card key={entry.id}>
                <CardContent className="pt-6 flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{entry.title}</CardTitle>
                    <CardDescription>
                      Created on {format(new Date(entry.createdAt), 'PPP')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" asChild>
                        <Link href={`/entry/${entry.id}`}>
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                        </Link>
                    </Button>
                     <Button variant="destructive" size="icon" onClick={() => handleDeleteEntry(entry.id)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                     </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FolderDialog({ children, onConfirm }: { children: React.ReactNode, onConfirm: (name: string) => void }) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');

    const handleConfirm = () => {
        onConfirm(name);
        setName('');
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                <DialogTitle>Create New Folder</DialogTitle>
                <DialogDescription>
                    Give your new folder a name. You can add entries to it later.
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                    Name
                    </Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" placeholder="e.g., Trip to Italy" />
                </div>
                </div>
                <DialogFooter>
                <Button type="button" onClick={handleConfirm}>Create Folder</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
