import { isDemoMode } from '@/lib/demo-mode';
import { FavoritesClient } from './FavoritesClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mis favoritos', robots: { index: false, follow: false } };

export default function FavoritesPage() {
  return <FavoritesClient demo={isDemoMode()} />;
}
