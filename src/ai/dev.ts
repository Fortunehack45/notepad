import { config } from 'dotenv';
config();

import '@/ai/flows/auto-summarize-notes.ts';
import '@/ai/flows/suggest-tags.ts';
import '@/ai/flows/convert-handwritten-notes.ts';