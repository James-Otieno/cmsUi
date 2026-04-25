import { environment } from '../../../environments/environment';

export function getUserPhotoUrl(photoUrl: string | null | undefined): string | null {
  if (!photoUrl) return null;
  if (photoUrl.startsWith('http')) return photoUrl;
  return `${environment.apiBase}${photoUrl}`;
}
