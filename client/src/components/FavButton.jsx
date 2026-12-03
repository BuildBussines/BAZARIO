import { useFavorites } from '../services/favorites';
export default function FavButton({ shopId }) {
  const { ids, toggle } = useFavorites(); const on = ids.has(shopId);
  return <button type="button" className={`fav ${on ? 'on' : ''}`} aria-label={on ? 'Remove from favourites' : 'Add to favourites'}
    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(shopId); }}>{on ? '♥' : '♡'}</button>;
}
