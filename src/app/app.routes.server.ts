import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'customers',          renderMode: RenderMode.Server },
  { path: 'customers/new',      renderMode: RenderMode.Server },
  { path: 'customers/:id/edit', renderMode: RenderMode.Server },
  { path: 'profile',            renderMode: RenderMode.Server },
  { path: 'admin/users',        renderMode: RenderMode.Server },
  { path: '**',                 renderMode: RenderMode.Prerender },
];
