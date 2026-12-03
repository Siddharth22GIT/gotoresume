import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db, toPublicUser } from '@/lib/db';
import { extractTextFromUploadedFile } from '@/lib/resume-parser';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file || file.size === 0) {
      return NextResponse.json({ error: 'Please choose a resume file.' }, { status: 400 });
    }

    const extracted = await extractTextFromUploadedFile(file);
    if (!extracted.text || extracted.text.length < 40) {
      return NextResponse.json(
        { error: 'Could not extract readable text from this file.' },
        { status: 400 }
      );
    }

    const savedResume = {
      fileName: extracted.fileName,
      fileType: extracted.fileType,
      extractedText: extracted.text,
      wordCount: extracted.text.split(/\s+/).filter(Boolean).length,
      updatedAt: new Date().toISOString(),
    };

    const updated = await db.updateUser(user.id, { savedResume });
    return NextResponse.json({ user: updated ? toPublicUser(updated) : toPublicUser(user) });
  } catch (err) {
    console.error('Profile resume upload error:', err);
    return NextResponse.json({ error: 'Failed to update saved resume.' }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const updated = await db.updateUser(user.id, { savedResume: null });
  return NextResponse.json({ user: updated ? toPublicUser(updated) : toPublicUser(user) });
}
