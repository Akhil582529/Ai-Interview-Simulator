import { NextRequest, NextResponse } from 'next/server';
import { extractText, getDocumentProxy } from 'unpdf';
import { extractSkills, topRoles } from '@/lib/resumeAnalyzer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('resume') as File;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];

    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: `Invalid file type: ${file.type}. Please upload PDF, DOCX, or TXT files only.` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = '';

    if (file.type === 'application/pdf') {
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      text = (await extractText(pdf, { mergePages: true })).text;
    } else if (file.type === 'text/plain') {
      text = buffer.toString('utf8');
    } else {
      return NextResponse.json(
        { success: false, error: 'DOCX is not supported yet. Please upload a PDF or TXT.' },
        { status: 400 }
      );
    }

    const skills = extractSkills(text);
    if (!skills.length) {
      return NextResponse.json(
        { success: false, error: 'No recognizable skills found' },
        { status: 400 }
      );
    }

    const job_titles = deduplicateTitles(topRoles(skills)).slice(0, 5);

    return NextResponse.json({ success: true, job_titles, extracted_skills: skills });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('💥 Server error:', message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// ── Deduplication ─────────────────────────────────────────────────────────────
function normaliseTitle(title: string): string {
  return title.toLowerCase()
    .replace(/\bjr\.?\b/g, 'junior').replace(/\bsr\.?\b/g, 'senior')
    .replace(/\bnew\s+grad\b/g, 'junior').replace(/\bentry[\s-]?level\b/g, 'junior')
    .replace(/\bsoftware\s+(engineer|developer|programmer)\b/g, 'developer')
    .replace(/\b(engineer|programmer|coder)\b/g, 'developer')
    .replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

function similarity(a: string, b: string): number {
  const setA = new Set(a.split(' ')), setB = new Set(b.split(' '));
  const intersection = [...setA].filter(w => setB.has(w)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

function deduplicateTitles(titles: string[], threshold = 0.6): string[] {
  const kept: string[] = [], normKept: string[] = [];
  for (const title of titles) {
    const norm = normaliseTitle(title);
    if (!normKept.some(e => similarity(e, norm) >= threshold)) {
      kept.push(title); normKept.push(norm);
    }
  }
  return kept;
}