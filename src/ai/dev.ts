import { config } from 'dotenv';
config();

import '@/ai/flows/explain-contract-clauses.ts';
import '@/ai/flows/suggest-alternative-clauses.ts';
import '@/ai/flows/assess-contract-risk.ts';