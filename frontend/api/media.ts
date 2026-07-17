/**
 * api/media.ts — matches chat/views.py MediaUploadView exactly
 * POST /media/upload/ multipart → { metadata: { url, width, height, filename, size } }
 */
import client from './client';
import type { MediaUploadResponse } from '@/types/api';

export const mediaApi = {
  upload: async (file: { uri: string; name: string; type: string }): Promise<MediaUploadResponse> => {
    const form = new FormData();
    form.append('file', file as any);

    const { data } = await client.post<MediaUploadResponse>('/media/upload/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  /**
   * Validate metadata before attaching to WS frame.
   * image: url + width + height required
   * file: url + filename + size required
   * video: url required
   */
  validateMetadata: (type: 'image' | 'video' | 'file', metadata: any): boolean => {
    if (!metadata || !metadata.url) return false;

    if (type === 'image') {
      return metadata.width !== undefined && metadata.height !== undefined;
    }
    if (type === 'file') {
      return metadata.filename !== undefined && metadata.size !== undefined;
    }
    // For video, url is sufficient
    return true;
  },
};
