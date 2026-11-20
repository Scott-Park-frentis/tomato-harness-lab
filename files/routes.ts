import { Router } from 'express';
import { listAttachments, saveAttachment } from './upload';

export const filesRouter = Router();

// POST /api/tasks/:id/files  { "filename": "회의록.pdf", "contentBase64": "..." }
filesRouter.post('/:id/files', (req, res) => {
  const { filename, contentBase64 } = req.body ?? {};
  if (typeof filename !== 'string' || typeof contentBase64 !== 'string') {
    res.status(400).json({ error: 'filename · contentBase64 가 필요합니다' });
    return;
  }
  const attachment = saveAttachment(Number(req.params.id), filename, contentBase64);
  res.status(201).json(attachment);
});

filesRouter.get('/:id/files', (req, res) => {
  res.json(listAttachments(Number(req.params.id)));
});
