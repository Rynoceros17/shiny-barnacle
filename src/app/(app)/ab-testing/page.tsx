"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Save,
  Smile,
  Meh,
  Frown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { JournalEntry, Mood } from "@/lib/types";

// This would normally be in its own file (e.g., src/lib/storage.ts)
// For simplicity in this prototype, it's included here.
const getEntries = (): JournalEntry[] => {
  if (typeof window === "undefined") return [];
  const entries = localStorage.getItem("journalEntries");
  return entries ? JSON.parse(entries) : [];
};

const saveEntries = (entries: JournalEntry[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("journalEntries", JSON.stringify(entries));
};

const Toolbar = ({ editor }: { editor: Editor | null }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-t-md border border-b-0 border-input bg-transparent p-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={cn("h-8 w-8", editor.isActive("bold") ? "is-active bg-accent" : "")}
        title="Bold"
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={cn("h-8 w-8", editor.isActive("italic") ? "is-active bg-accent" : "")}
        title="Italic"
      >
        <Italic className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        disabled={!editor.can().chain().focus().toggleUnderline().run()}
        className={cn("h-8 w-8", editor.isActive("underline") ? "is-active bg-accent" : "")}
        title="Underline"
      >
        <UnderlineIcon className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        className={cn("h-8 w-8", editor.isActive("strike") ? "is-active bg-accent" : "")}
        title="Strikethrough"
      >
        <Strikethrough className="h-4 w-4" />
      </Button>
      <Separator orientation="vertical" className="h-8 mx-1" />
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={cn("h-8 w-8", editor.isActive("heading", { level: 2 }) ? "is-active bg-accent" : "")}
        title="Heading 2"
      >
        <Heading2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={cn("h-8 w-8", editor.isActive("heading", { level: 3 }) ? "is-active bg-accent" : "")}
        title="Heading 3"
      >
        <Heading3 className="h-4 w-4" />
      </Button>
      <Separator orientation="vertical" className="h-8 mx-1" />
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={cn("h-8 w-8", editor.isActive("bulletList") ? "is-active bg-accent" : "")}
        title="Bullet List"
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={cn("h-8 w-8", editor.isActive("orderedList") ? "is-active bg-accent" : "")}
        title="Ordered List"
      >
        <ListOrdered className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={cn("h-8 w-8", editor.isActive("blockquote") ? "is-active bg-accent" : "")}
        title="Blockquote"
      >
        <Quote className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default function NewEntryPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState<Mood>("neutral");
  const [tags, setTags] = useState("");

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: "",
    editorProps: {
      attributes: {
        class: "prose dark:prose-invert max-w-none focus:outline-none min-h-[300px] p-4",
      },
    },
  });

  const handleSave = () => {
    if (!title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    if (editor?.getHTML() === "<p></p>") {
      toast({ title: "Content cannot be empty", variant: "destructive" });
      return;
    }

    const newEntry: JournalEntry = {
      id: new Date().toISOString(),
      title,
      content: editor?.getHTML() || "",
      date: new Date().toISOString(),
      mood,
      tags: tags.split(",").map(tag => tag.trim()).filter(Boolean),
    };

    const entries = getEntries();
    saveEntries([newEntry, ...entries]);

    toast({ title: "Entry Saved!", description: "Your thoughts are safe with us." });
    router.push("/features"); // Navigate to the journal list page
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">New Journal Entry</h1>
          <p className="text-muted-foreground">Capture your thoughts, feelings, and memories.</p>
        </div>
        <Button onClick={handleSave}>
          <Save className="mr-2" />
          Save Entry
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input 
                id="title" 
                placeholder="What's on your mind?" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>How are you feeling?</Label>
                <RadioGroup defaultValue="neutral" className="flex gap-4 items-center" onValueChange={(value: Mood) => setMood(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="happy" id="r1" />
                    <Label htmlFor="r1"><Smile className="text-green-500" /></Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="neutral" id="r2" />
                    <Label htmlFor="r2"><Meh className="text-yellow-500" /></Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sad" id="r3" />
                    <Label htmlFor="r3"><Frown className="text-blue-500" /></Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input 
                  id="tags" 
                  placeholder="e.g., work, personal, idea"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
                <Label>Your thoughts</Label>
                <div className="rounded-md border border-input">
                    <Toolbar editor={editor} />
                    <EditorContent editor={editor} />
                </div>
            </div>

          </div>
        </CardContent>
      </Card>
    </div>
  );
}
