import { NextRequest } from 'next/server';
import { tryProxyToBackend } from '../../../lib/backendProxy';

export const dynamic = 'force-dynamic';

function guidedReply(message: string) {
  const question = message.toLowerCase();
  if (/quiz|assessment|check.?in|result/.test(question)) return 'Career check-in /quiz par hai. Ye 12 sawalon ka reflection tool hai; result ke baad TAKE THE QUIZ AGAIN se dobara attempt kar sakte hain.';
  if (/job|role|career|position|opening|work/.test(question)) return 'Current positions /careers par dekhein. Agar live feed temporarily unavailable ho to page curated role families bhi dikhata hai. Har listing ka original source zaroor check karein.';
  if (/github|repo|repository|mcp|agent|voice|api/.test(question)) return 'GitHub ke popular MCP, agent, voice, API aur content-creation projects /blogs ke Trending on GitHub section mein milte hain.';
  if (/dashboard|account|register|login|sign/.test(question)) return 'Register ya login ke baad /dashboard par aapke role ke mutabiq student, graduate, ya professional guidance milti hai.';
  return 'Main quiz, careers, GitHub repositories, learning plans, CVs aur interviews mein madad kar sakta hoon. Apna sawal neeche likh kar bhejein.';
}

export async function POST(request: NextRequest) {
  // Account conversations go through the authenticated endpoint so the API can persist them.
  const hasSession = request.cookies.has('accessToken') || Boolean(request.headers.get('authorization')?.startsWith('Bearer '));
  const endpoint = hasSession ? 'chatbot/message' : 'chatbot/ask';
  const response = await tryProxyToBackend(request, endpoint);

  if (response) return response;
  const body = await request.clone().json().catch(() => ({})) as { message?: string };
  return Response.json({ success: true, response: guidedReply(String(body.message || '')), provider: 'guided' });
}
