import { getUser, title } from '../lib/codewars.js';
import { badge, send } from '../lib/render.js';

export default async function handler(req, res) {
  const { user, lang } = req.query;
  try {
    const { ranks } = await getUser(user);
    const key = lang ? String(lang).toLowerCase() : null;
    const rank = key ? Object.hasOwn(ranks.languages, key) && ranks.languages[key] : ranks.overall;
    if (!rank) throw new Error('Language not found');
    send(res, badge(key ? title(key) : 'Codewars', `${rank.name} · ${rank.score} XP`, rank.color));
  } catch (e) {
    send(res, badge('codewars', e.message, 'red'), false);
  }
}
