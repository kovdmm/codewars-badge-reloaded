import { getUser } from '../lib/codewars.js';
import { badge, card, send } from '../lib/render.js';

export default async function handler(req, res) {
  const { user, limit, theme, borderless } = req.query;
  try {
    send(res, card(await getUser(user), { limit, theme, borderless: borderless === 'true' }));
  } catch (e) {
    send(res, badge('codewars', e.message, 'red'), false);
  }
}
