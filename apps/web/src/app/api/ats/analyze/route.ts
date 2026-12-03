import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { analyzeResumeForRole } from '@gotoresume/ats-engine';
import { ROLES, SavedResumeInfo } from '@gotoresume/shared';
import { getCurrentUser } from '@/lib/auth';
import { db, toPublicUser } from '@/lib/db';
import { extractTextFromUploadedFile } from '@/lib/resume-parser';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in or create a free account to get 3 free ATS checks.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    if (user.checksRemaining <= 0) {
      return NextResponse.json(
        {
          error: 'Your ATS check balance is exhausted. Top up 5 checks (₹99) or 10 checks (₹149) to continue.',
          code: 'INSUFFICIENT_CHECKS',
          checksRemaining: 0,
        },
        { status: 402 }
      );
    }

    const formData = await req.formData();
    const roleId = (formData.get('roleId') as string) || ROLES[0].id;
    const useSavedResume = formData.get('useSavedResume') === 'true';
    const file = formData.get('file') as File | null;

    let resumeText = '';
    let fileName = '';
    let updatedSavedResume: SavedResumeInfo | null = user.savedResume;

    if (file && file.size > 0) {
      const extracted = await extractTextFromUploadedFile(file);
      if (!extracted.text || extracted.text.length < 40) {
        return NextResponse.json(
          { error: 'Could not extract readable text from this file. Please upload a valid text-based PDF, DOCX, or TXT resume.' },
          { status: 400 }
        );
      }
      resumeText = extracted.text;
      fileName = extracted.fileName;
      updatedSavedResume = {
        fileName: extracted.fileName,
        fileType: extracted.fileType,
        extractedText: extracted.text,
        wordCount: extracted.text.split(/\s+/).filter(Boolean).length,
        updatedAt: new Date().toISOString(),
      };
    } else if (useSavedResume && user.savedResume?.extractedText) {
      resumeText = user.savedResume.extractedText;
      fileName = user.savedResume.fileName;
    } else {
      return NextResponse.json(
        { error: 'Please upload a resume file or use your saved profile resume.' },
        { status: 400 }
      );
    }

    const analysis = await analyzeResumeForRole(resumeText, roleId, process.env.GROQ_API_KEY);

    const historyEntry = {
      id: crypto.randomUUID(),
      roleId: analysis.roleId,
      roleTitle: analysis.roleTitle,
      fileName,
      overallScore: analysis.overallScore,
      verdict: analysis.verdict,
      createdAt: new Date().toISOString(),
    };

    const updatedUser = await db.updateUser(user.id, {
      checksRemaining: Math.max(0, user.checksRemaining - 1),
      totalChecksUsed: (user.totalChecksUsed || 0) + 1,
      savedResume: updatedSavedResume,
      history: [historyEntry, ...(user.history || [])].slice(0, 25),
    });

    return NextResponse.json({
      analysis,
      user: updatedUser ? toPublicUser(updatedUser) : toPublicUser(user),
    });
  } catch (err) {
    console.error('ATS analyze error:', err);
    return NextResponse.json({ error: 'Failed to analyze resume.' }, { status: 500 });
  }
}
