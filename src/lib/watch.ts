import type { Project } from '../data/site';
import { url } from './url';

/** What a button needs to open a project's video in the viewer: the copy on this site when there is one, YouTube's otherwise. */
export const watch = (p: Project) => ({
  'data-video': p.video.id,
  'data-file': p.video.file && url(p.video.file),
  'data-captions': p.video.captions && url(p.video.captions),
  'data-title': p.video.title,
  'data-meta': `${p.relation} · ${p.role}`,
});
