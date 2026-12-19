import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  Link2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { MediaAssetRecord, MediaCategory } from '../../types/nazrene.ts';

interface CmsMediaManagerProps {
  accessToken: string;
  assets: MediaAssetRecord[];
  warning: string | null;
  migrationRequired: boolean;
  onRefresh: () => void;
}

const CATEGORIES: Array<{ id: 'all' | MediaCategory; label: string }> = [
  { id: 'all', label: 'All Assets' },
  { id: 'hero', label: 'Hero' },
  { id: 'logo', label: 'Logos' },
  { id: 'service', label: 'Services' },
  { id: 'illustration', label: 'Illustrations' },
  { id: 'general', label: 'General' },
];

export function CmsMediaManager({
  accessToken,
  assets,
  warning,
  migrationRequired,
  onRefresh,
}: CmsMediaManagerProps) {
  const [filter, setFilter] = useState<'all' | MediaCategory>('all');
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<MediaCategory>('general');
  const [altText, setAltText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleAssets =
    filter === 'all' ? assets : assets.filter((asset) => asset.category === filter);

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setFeedback({
        type: 'error',
        text: 'Only PNG, JPEG, WebP, or GIF images are supported.',
      });
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        text: 'File exceeds 2 MB limit. Please compress or resize before uploading.',
      });
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read selected image file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          label: label.trim() || file.name.replace(/\.[^.]+$/, ''),
          category,
          altText: altText.trim(),
          mimeType: file.type,
          base64Data,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Upload failed.');
      }

      setLabel('');
      setAltText('');
      setFeedback({ type: 'success', text: 'Image uploaded and saved to Media Library.' });
      onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to upload image.',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleRegisterUrl(e: FormEvent) {
    e.preventDefault();
    if (!externalUrl.trim()) return;
    setFeedback(null);
    setUploading(true);
    try {
      const res = await fetch('/api/admin/media/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          label: label.trim() || 'Linked Asset',
          category,
          url: externalUrl.trim(),
          altText: altText.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to register asset URL.');
      setLabel('');
      setAltText('');
      setExternalUrl('');
      setFeedback({ type: 'success', text: 'Linked asset added to Media Library.' });
      onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to register URL.',
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/media/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Could not remove asset.');
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Media asset removed.' });
      onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to remove asset.',
      });
    }
  }

  function handleCopy(asset: MediaAssetRecord) {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(asset.url);
    }
    setCopiedId(asset.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div className="space-y-6">
      {(warning || migrationRequired) && (
        <div className="rounded-xl border border-[#B96850] bg-[#FFFFFF] p-4 flex items-start gap-3 text-xs text-[#242421]">
          <AlertCircle className="w-4 h-4 text-[#B96850] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {warning ||
              'Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor to enable uploading and persisting custom media assets.'}
          </p>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border p-4 flex items-start gap-3 text-xs font-medium ${
            feedback.type === 'error'
              ? 'border-[#B96850] bg-[#FFFFFF] text-[#242421]'
              : 'border-[#A7B29B] bg-[#F8F5EF] text-[#242421]'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#B96850] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#3B4732] shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Upload & Register Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#242421]">
            <Upload className="w-4 h-4 text-[#B96850]" />
            <span>Upload Image Asset</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Asset label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="px-3 py-2 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MediaCategory)}
              className="px-3 py-2 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
            >
              <option value="hero">Hero</option>
              <option value="logo">Logo</option>
              <option value="service">Service</option>
              <option value="illustration">Illustration</option>
              <option value="general">General</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Descriptive alt text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
          />

          <label className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[#242421] hover:bg-[#B96850] text-xs font-bold text-[#F8F5EF] transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading…' : 'Choose PNG / JPEG / WebP / GIF (max 2 MB)'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={uploading}
              onChange={(e) => void handleFileUpload(e)}
              className="sr-only"
            />
          </label>
        </div>

        <form
          onSubmit={(e) => void handleRegisterUrl(e)}
          className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#242421]">
            <Link2 className="w-4 h-4 text-[#B96850]" />
            <span>Register Asset URL</span>
          </div>
          <p className="text-xs text-[#3B4732] font-semibold">
            Add an existing <span className="font-mono">https://</span> image URL or relative path
            to reuse across Homepage, Services, and About.
          </p>
          <input
            type="text"
            required
            placeholder="https://... or /videos/..."
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
          />
          <button
            type="submit"
            disabled={uploading}
            className="w-full px-4 py-3 rounded-lg border border-[#242421] bg-[#F8F5EF] hover:bg-[#242421] hover:text-[#F8F5EF] text-xs font-bold text-[#242421] transition-colors cursor-pointer"
          >
            Add Linked Asset
          </button>
        </form>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
              filter === cat.id
                ? 'bg-[#242421] text-[#F8F5EF]'
                : 'bg-[#FFFFFF] border border-[#DCD6CC] text-[#2B2B27] hover:border-[#242421]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleAssets.map((asset) => {
          const isVideo = /\.(mp4|webm)$/i.test(asset.url) || asset.mimeType === 'video/mp4';
          return (
            <div
              key={asset.id}
              className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[16/10] bg-[#242421] relative overflow-hidden flex items-center justify-center">
                {isVideo ? (
                  <video
                    src={asset.url}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.label}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                {!asset.url && <ImageIcon className="w-6 h-6 text-[#C6D1BC]" />}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#242421] truncate">{asset.label}</p>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B4732] shrink-0">
                      {asset.category}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-[#3B4732] truncate mt-0.5">
                    {asset.url}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#DCD6CC]">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#242421] hover:text-[#B96850] cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3B4732]" />
                        <span>Copied URL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>

                  {asset.builtIn ? (
                    <span className="text-[11px] font-medium text-[#3B4732]">Built-in</span>
                  ) : confirmDeleteId === asset.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDelete(asset.id)}
                        className="px-2 py-1 rounded bg-[#B96850] text-[#F8F5EF] text-[11px] font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded border border-[#DCD6CC] text-[11px] font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(asset.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#3B4732] hover:text-[#B96850] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
