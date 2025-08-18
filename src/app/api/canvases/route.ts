
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// The path to our "database" folder.
const dataDir = path.join(process.cwd(), 'data');

export async function GET() {
  try {
    // Ensure the data directory exists before trying to read from it.
    await fs.mkdir(dataDir, { recursive: true });
    
    const files = await fs.readdir(dataDir);
    // Filter for .json files and map to just the canvas ID (filename without extension)
    const canvasIds = files
      .filter(file => file.endsWith('.json'))
      .map(file => file.replace('.json', ''));
      
    return NextResponse.json(canvasIds);
  } catch (error) {
    console.error('Failed to list canvases:', error);
    return NextResponse.json({ message: 'Error listing canvases' }, { status: 500 });
  }
}
