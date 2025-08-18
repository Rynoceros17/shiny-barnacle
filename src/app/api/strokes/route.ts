
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// The path to our "database" folder.
const dataDir = path.join(process.cwd(), 'data');

async function getStrokes(canvasId: string) {
  const filePath = path.join(dataDir, `${canvasId}.json`);
  try {
    await fs.mkdir(dataDir, { recursive: true }); // Ensure directory exists
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return []; // If file doesn't exist, start with an empty array.
    }
    throw error;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const canvasId = searchParams.get('id');

  if (!canvasId) {
    return NextResponse.json({ message: 'Canvas ID is required' }, { status: 400 });
  }

  try {
    const strokes = await getStrokes(canvasId);
    return NextResponse.json(strokes);
  } catch (error) {
    console.error('Failed to read strokes:', error);
    return NextResponse.json({ message: 'Error reading strokes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const canvasId = searchParams.get('id');

  if (!canvasId) {
    return NextResponse.json({ message: 'Canvas ID is required' }, { status: 400 });
  }

  try {
    const newStroke = await request.json();
    const strokes = await getStrokes(canvasId);
    
    // Simple conflict resolution: if a stroke with the same ID exists, ignore the new one.
    // A more robust solution would be needed for a production app.
    if (!strokes.some((s: any) => s.id === newStroke.id)) {
        strokes.push(newStroke);
    }

    const filePath = path.join(dataDir, `${canvasId}.json`);
    await fs.writeFile(filePath, JSON.stringify(strokes, null, 2), 'utf-8');
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to save stroke:', error);
    return NextResponse.json({ message: 'Error saving stroke' }, { status: 500 });
  }
}
