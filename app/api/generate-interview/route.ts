import { NextRequest, NextResponse } from 'next/server';
import { generateInterviewQuestions } from '@/utils/GeminiAIModal';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      role,
      experience,
      skills,
      isRecommended,
      jobDescription,
      questionType = 'hybrid',
      questionCount = 8,
    } = body;

    const jd = (jobDescription ?? '').toString().trim().slice(0, 4000);
    const count = Math.min(Math.max(Number(questionCount) || 8, 5), 12);

    // ✅ Check role first
    if (!role) {
      return NextResponse.json(
        { error: 'Role is required' },
        { status: 400 }
      );
    }

    // ✅ If not recommended and no job description, require more details
    if (!isRecommended && !jd && (!experience || !skills)) {
      return NextResponse.json(
        { error: 'Experience and skills are required for custom interviews' },
        { status: 400 }
      );
    }

    // ✅ API key check
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: 'Google Generative AI API key not configured' },
        { status: 500 }
      );
    }

    const typeInstructions: Record<string, string> = {
      technical: 'All questions must be technical (concepts, problem solving, design, tools).',
      behavioural: 'All questions must be behavioural or situational (teamwork, conflict, ownership, past projects).',
      hybrid: 'Mix roughly 70% technical and 30% behavioural questions.',
    };

    // ✅ Dynamic prompt
    const prompt = `
Generate exactly ${count} interview questions for:
Role: ${role}
${experience ? `Experience Level: ${experience}` : ''}
${skills ? `Key Skills: ${skills}` : ''}
${jd ? `Job Description (base the questions mainly on its requirements):\n"""\n${jd}\n"""` : isRecommended ? 'Base the questions on common expectations for this role.' : ''}
${typeInstructions[questionType] ?? typeInstructions.hybrid}
Dont include any other text just list down the questions
`;

    const questions = await generateInterviewQuestions(prompt);

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate interview questions' },
      { status: 500 }
    );
  }
}