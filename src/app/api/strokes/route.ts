
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// The path to our "database", a simple JSON file.
const dataFilePath = path.join(process.cwd(), 'strokes.json');

// Helper function to read strokes from the file.
async function getStrokes() {
  try {
    const data = await fs.readFile(dataFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // If the file doesn't exist, start with an empty array.
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

/**
 * GET /api/strokes
 * Retrieves the current list of all strokes from the shared file.
 */
export async function GET() {
  try {
    const strokes = await getStrokes();
    return NextResponse.json(strokes);
  } catch (error) {
    console.error('Failed to read strokes:', error);
    return NextResponse.json({ message: 'Error reading strokes' }, { status: 500 });
  }
}

/**
 * POST /api/strokes
 * Adds a new stroke to the shared file.
 */
export async function POST(request: Request) {
  try {
    const newStroke = await request.json();
    
    // For this simple implementation, we'll just append.
    // A more robust solution might handle conflicts or ordering.
    const strokes = await getStrokes();
    strokes.push(newStroke);
    
    await fs.writeFile(dataFilePath, JSON.stringify(strokes, null, 2), 'utf-8');
    
    return NextResponse.json({ success: true, stroke: newStroke });
  } catch (error) {
    console.error('Failed to save stroke:', error);
    return NextResponse.json({ message: 'Error saving stroke' }, { status: 500 });
  }
}
