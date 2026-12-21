import { generateText, Output } from 'ai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { LANES } from '@/data/books';

const RecommendationSchema = z.object({
  recommendations: z
    .array(
      z.object({
        title: z.string().describe('The real title of a published book'),
        author: z.string().describe('The real author of the book'),
        year: z
          .number()
          .int()
          .min(1800)
          .max(2026)
          .describe('The real first publication year of the book'),
        lane: z.enum([
          'Painterly & Eccentric Gothic',
          'Folk Dread & Uncanny Magic',
          'Period Romance & Shadow',
          'Stillness & Creative Spirit',
        ]),
        note: z
          .string()
          .describe(
            'A warm, evocative 1-2 sentence curator note explaining the tone, atmosphere, and why a reader of The Cabinet would love it'
          ),
        tags: z
          .array(z.string())
          .min(2)
          .max(4)
          .describe('2 to 4 short mood/format tags like Short, Gothic, Dreamy Prose, Audio-Friendly'),
        excerpt: z
          .string()
          .describe(
            'A 2-3 sentence atmospheric style study / tasting note capturing the book’s sensory texture and emotional heart (do not fabricate verbatim copyrighted quotes; frame clearly as a style study or tasting note)'
          ),
      })
    )
    .length(3),
});

const RequestSchema = z.object({
  lane: z.string().optional(),
  format: z
    .enum(['any-online', 'free-public-domain', 'audiobook', 'ebook'])
    .optional(),
  era: z.enum(['2000-plus', 'any']).optional(),
  moodPrompt: z.string().max(400).optional(),
  existingTitles: z.array(z.string()).max(100).optional(),
  recentNotes: z.array(z.string()).max(6).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid recommendation request.' },
        { status: 400 }
      );
    }

    const {
      lane,
      format = 'any-online',
      era = '2000-plus',
      moodPrompt,
      existingTitles = [],
      recentNotes = [],
    } = parsed.data;
    const model = process.env.AI_GATEWAY_MODEL || 'google/gemini-2.5-flash';

    const laneInstruction =
      lane && lane !== 'all' && LANES.includes(lane as (typeof LANES)[number])
        ? `Focus all 3 recommendations in the reading lane: "${lane}".`
        : `Spread the 3 recommendations across the four reading lanes (${LANES.join(', ')}).`;

    const formatInstruction =
      format === 'free-public-domain'
        ? 'STRICT AVAILABILITY REQUIREMENT: Recommend ONLY classic public-domain books that are freely readable online (Project Gutenberg) and/or free in audio (LibriVox) on mobile.'
        : format === 'audiobook'
          ? 'STRICT AVAILABILITY REQUIREMENT: Recommend ONLY widely published books with well-known, readily available mobile audiobook editions (Libby/OverDrive, Audible, Apple Books, or Spotify).'
          : format === 'ebook'
            ? 'STRICT AVAILABILITY REQUIREMENT: Recommend ONLY widely published books readily available as mobile ebooks (Libby/OverDrive, Kindle, Apple Books, or Bookshop.org ebooks).'
            : 'STRICT AVAILABILITY REQUIREMENT: Recommend ONLY widely published, in-print books that are readily available online and on mobile in ebook, audiobook (Libby/OverDrive/Audible), or mainstream print editions. Never recommend obscure, out-of-print, or hard-to-find titles.';

    const eraInstruction =
      format === 'free-public-domain'
        ? 'ERA: Because the reader asked for free public-domain works, choose classic public-domain titles.'
        : era === '2000-plus'
          ? 'STRICT PUBLICATION YEAR REQUIREMENT: Every single recommended book MUST have been originally published in the year 2000 or later (2000–2026). Do NOT recommend any book published before 2000.'
          : 'ERA: You may recommend books from any publication era, balancing contemporary voices and timeless classics.';

    const prompt = [
      'You are the eccentric, literary curator of "The Cabinet", a personal commonplace book and companion reader.',
      'The reader loves painterly Victorian/Belle Époque atmosphere, Poor Things whimsy, haunting gothic stories with a tender good heart underneath, folk dread, uncanny magic, period romance, and contemplative stillness.',
      laneInstruction,
      eraInstruction,
      formatInstruction,
      moodPrompt?.trim()
        ? `The reader specifically asked for: "${moodPrompt.trim()}"`
        : 'Pick 3 wonderfully atmospheric, distinct, real published books.',
      existingTitles.length > 0
        ? `Do NOT recommend any of these books already on their shelf: ${existingTitles.join(', ')}.`
        : '',
      recentNotes.length > 0
        ? `For taste context, here are a few lines the reader clipped to their commonplace notebook:\n- ${recentNotes.join('\n- ')}`
        : '',
      'Every book MUST be a real, published book by its real author with its accurate first publication year. Include format tags (such as "Ebook", "Audio-Friendly", or "Print") among the 2-4 tags. Keep the curator notes intimate, vivid, and concise.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const { output } = await generateText({
      model,
      output: Output.object({
        schema: RecommendationSchema,
      }),
      prompt,
    });

    return NextResponse.json({
      recommendations: output.recommendations,
      model,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    const isAuthIssue =
      /api key|oidc|unauthorized|401|authentication|gateway/i.test(message);

    return NextResponse.json(
      {
        error: isAuthIssue
          ? 'AI recommendations require Vercel AI Gateway (enabled automatically on Vercel deployments, or set AI_GATEWAY_API_KEY locally).'
          : 'Could not generate recommendations right now. Please try again in a moment.',
      },
      { status: isAuthIssue ? 503 : 500 }
    );
  }
}
