import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

/* Who may read what.
   - Everyone (search engines, AI search and assistants fetching for a person — Googlebot, Bingbot, OAI-SearchBot,
     ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot …): the pages, the catalogue API (/api/v1/) and the
     library's free files (/api/files/downloads/, /api/files/public/).
   - Not for crawlers: the forms and counters (/api/lead, /api/presence), the app's private templates
     (/api/templates), Pro files (/api/files/models/).
   - Crawlers that gather text to TRAIN models are kept out — reading the site for search is not consent to train
     on it. One switch: ALLOW_TRAINING. */
const ALLOW_TRAINING = false;
const TRAINING = ['GPTBot', 'Google-Extended', 'CCBot', 'ClaudeBot', 'Applebot-Extended', 'Meta-ExternalAgent', 'Bytespider'];
/* AI search and assistants that fetch a page for a person. The `*` group already lets them in; they are named
   here as well, with the same rules, so that nobody reading robots.txt takes the training block for a block on AI
   search (a named group replaces `*` for that bot, so it must carry the full rules). */
const AI_SEARCH = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'DuckAssistBot', 'MistralAI-User'];

export default function robots(): MetadataRoute.Robots {
  const shared = {
    allow: ['/', '/api/v1/', '/api/files/downloads/', '/api/files/public/'],
    disallow: ['/api/lead', '/api/presence', '/api/templates', '/api/files/models/', '/api/health'],
  };
  return {
    rules: [{ userAgent: '*', ...shared }, { userAgent: AI_SEARCH, ...shared }, ...(ALLOW_TRAINING ? [] : [{ userAgent: TRAINING, disallow: ['/'] }])],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
