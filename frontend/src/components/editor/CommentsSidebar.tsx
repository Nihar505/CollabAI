'use client';

import React, { useEffect, useState, useCallback } from 'react';
import * as Y from 'yjs';
import type { WebsocketProvider } from 'y-websocket';
import type { IndexeddbPersistence } from 'y-indexeddb';
import {
  X,
  MessageSquare,
  Trash2,
  CheckCircle,
  Clock,
  MessageCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Editor } from '@tiptap/react';

interface Comment {
  id: string;
  author: { id: string; name: string; color: string };
  text: string;
  createdAt: number;
  from: Uint8Array; // Yjs relative position
  to: Uint8Array;   // Yjs relative position
  resolved: boolean;
}

interface CommentsSidebarProps {
  ydoc: Y.Doc | null;
  provider?: WebsocketProvider | null;
  persistence?: IndexeddbPersistence | null;
  syncStatus?: 'connecting' | 'connected' | 'disconnected';
  editor: Editor | null;
  onClose: () => void;
  currentUserId: string;
}

const SYNC_TIMEOUT_MS = 8000;

export const CommentsSidebar = ({
  ydoc,
  provider,
  persistence,
  syncStatus,
  editor,
  onClose,
  currentUserId,
}: CommentsSidebarProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const readComments = useCallback((doc: Y.Doc): boolean => {
    try {
      const commentsMap = doc.getMap<Comment>('comments');
      const items: Comment[] = [];
      commentsMap.forEach((val) => {
        if (val && typeof val === 'object') {
          items.push(val);
        }
      });
      setComments(items.sort((a, b) => b.createdAt - a.createdAt));
      return true;
    } catch {
      setError("We couldn't read comments for this document. Try again.");
      setIsLoading(false);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!ydoc) {
      const timer = setTimeout(() => {
        setError('Comments are taking longer than expected to load. Please try again.');
        setIsLoading(false);
      }, SYNC_TIMEOUT_MS);
      return () => clearTimeout(timer);
    }

    const commentsMap = ydoc.getMap<Comment>('comments');
    let settled = false;

    const handleMapChange = () => {
      readComments(ydoc);
    };

    const finishLoading = () => {
      if (settled) return;
      settled = true;
      if (readComments(ydoc)) {
        setError(null);
        setIsLoading(false);
      }
    };

    const finishIfReadyFromLocal = () => {
      if (settled) return;
      if (commentsMap.size > 0 || !provider || provider.synced) {
        finishLoading();
      } else {
        readComments(ydoc);
      }
    };

    commentsMap.observe(handleMapChange);

    const serverSynced = Boolean(provider?.synced || (!provider && !persistence));
    const localSyncedWithData = Boolean(
      persistence?.synced && (commentsMap.size > 0 || !provider)
    );

    if (serverSynced || localSyncedWithData) {
      const syncTimer = setTimeout(finishLoading, 0);
      return () => {
        clearTimeout(syncTimer);
        commentsMap.unobserve(handleMapChange);
      };
    }

    const onProviderSync = (synced: boolean) => {
      if (synced) {
        finishLoading();
      }
    };

    const onPersistenceSynced = () => {
      finishIfReadyFromLocal();
    };

    const onConnectionError = () => {
      if (settled) return;
      settled = true;
      setError('Unable to connect to the comments server. Check your connection and try again.');
      setIsLoading(false);
    };

    provider?.on('sync', onProviderSync);
    provider?.on('connection-error', onConnectionError);
    persistence?.on('synced', onPersistenceSynced);

    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      setError('Timed out while loading comments. Please try again.');
      setIsLoading(false);
    }, SYNC_TIMEOUT_MS);

    return () => {
      clearTimeout(timeout);
      commentsMap.unobserve(handleMapChange);
      provider?.off('sync', onProviderSync);
      provider?.off('connection-error', onConnectionError);
      persistence?.off('synced', onPersistenceSynced);
    };
  }, [ydoc, provider, persistence, retryCount, readComments]);

  const effectiveError =
    error ??
    (syncStatus === 'disconnected' && isLoading && !provider?.synced && comments.length === 0
      ? 'Unable to connect to the comments server. Check your connection and try again.'
      : null);
  const effectiveLoading = isLoading && !effectiveError;

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    if (provider && !provider.wsconnected) {
      provider.connect();
    }
    setRetryCount((count) => count + 1);
  };

  const resolveComment = (id: string) => {
    if (!ydoc) return;
    const commentsMap = ydoc.getMap<Comment>('comments');
    const comment = commentsMap.get(id);
    if (comment) {
      commentsMap.set(id, { ...comment, resolved: true });
      
      // Also remove the mark from the editor if possible
      if (editor) {
        // In a real-world scenario, we'd find the range and remove the mark
        // For simplicity, we'll just update the map state
      }
    }
  };

  const deleteComment = (id: string) => {
    if (!ydoc) return;
    const commentsMap = ydoc.getMap<Comment>('comments');
    commentsMap.delete(id);
    // Remove mark from editor
    if (editor) {
      // Find and remove mark with this ID
      // This is complex in Tiptap/ProseMirror, usually done via commands
    }
  };

  const scrollToComment = (comment: Comment) => {
    if (!editor || !ydoc) return;

    try {
      const from = Y.createAbsolutePositionFromRelativePosition(
        Y.decodeRelativePosition(comment.from),
        ydoc
      ) as { pos: number } | null;
      if (from && editor && editor.view) {
        editor.chain().focus().setTextSelection(from.pos).scrollIntoView().run();
      }
    } catch (e) {
      console.error('Failed to scroll to comment', e);
    }
  };

  const activeComments = comments.filter(c => !c.resolved);
  const resolvedComments = comments.filter(c => c.resolved);

  return (
    <div className="w-80 border-l border-slate-200 bg-slate-50/30 flex flex-col h-full shadow-2xl animate-fade-in z-30">
      <div className="px-6 py-5 border-b border-white bg-white/50 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-indigo-600" />
          <h2 className="font-bold text-slate-900 tracking-tight">Comments</h2>
          {!effectiveLoading && !effectiveError && (
            <span className="bg-indigo-100 text-indigo-600 text-[10px] font-black px-2 py-0.5 rounded-full">
              {activeComments.length}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          aria-label="Close comments sidebar"
          className="w-8 h-8 rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center text-slate-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {effectiveLoading ? (
          <div role="status" aria-live="polite" className="space-y-4 py-6">
            <div className="flex flex-col items-center justify-center text-center px-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-3 text-indigo-600">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Loading comments...</h3>
              <p className="text-xs text-slate-500 font-medium">Syncing document comments.</p>
            </div>
            <div className="space-y-3 pt-2" aria-hidden="true">
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm animate-pulse space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-slate-200" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-2.5 w-24 bg-slate-200 rounded" />
                      <div className="h-2 w-16 bg-slate-100 rounded" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full bg-slate-100 rounded" />
                    <div className="h-2.5 w-3/4 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : effectiveError ? (
          <div
            role="alert"
            className="bg-rose-50/70 border border-rose-200/80 rounded-2xl p-6 text-center my-8"
          >
            <div className="w-12 h-12 rounded-2xl bg-white border border-rose-100 shadow-sm flex items-center justify-center mx-auto mb-3 text-rose-500">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Couldn&apos;t load comments</h3>
            <p className="text-xs text-rose-700/90 leading-relaxed font-medium mb-4">
              {effectiveError}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100/60 transition-colors shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try again
            </button>
          </div>
        ) : activeComments.length === 0 && resolvedComments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center mb-4 text-slate-300">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="text-slate-900 font-bold mb-1">No comments yet</h3>
            <p className="text-slate-500 text-xs leading-relaxed font-medium">
              Select text in the document and use the comment toolbar button or type /comment to leave feedback.
            </p>
          </div>
        ) : (
          <>
            {activeComments.length === 0 && resolvedComments.length > 0 && (
              <p className="text-xs text-slate-500 font-medium text-center pt-2">
                All comments resolved
              </p>
            )}

            {activeComments.map((comment) => (
              <CommentItem 
                key={comment.id} 
                comment={comment} 
                onResolve={() => resolveComment(comment.id)}
                onDelete={() => deleteComment(comment.id)}
                onClick={() => scrollToComment(comment)}
                isAuthor={comment.author.id === currentUserId}
              />
            ))}

            {resolvedComments.length > 0 && (
              <div className="pt-6">
                <div className="flex items-center gap-2 px-2 mb-3 text-slate-400">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Resolved</span>
                </div>
                <div className="space-y-3 opacity-60 grayscale-[0.5]">
                  {resolvedComments.map((comment) => (
                    <CommentItem 
                      key={comment.id} 
                      comment={comment} 
                      onDelete={() => deleteComment(comment.id)}
                      onClick={() => scrollToComment(comment)}
                      isAuthor={comment.author.id === currentUserId}
                      resolved
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-4 border-t border-white bg-white/50">
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] text-center leading-normal">
          Comments auto-sync across devices
        </p>
      </div>
    </div>
  );
};

interface CommentItemProps {
  comment: Comment;
  onResolve?: () => void;
  onDelete: () => void;
  onClick: () => void;
  isAuthor: boolean;
  resolved?: boolean;
}

const CommentItem = ({ comment, onResolve, onDelete, onClick, isAuthor, resolved }: CommentItemProps) => {
  return (
    <div 
      className={`group bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer ${resolved ? 'border-transparent shadow-none bg-slate-50/50' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div 
            className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shadow-sm shrink-0"
            style={{ backgroundColor: comment.author.color }}
          >
            {comment.author.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900 truncate tracking-tight">{comment.author.name}</div>
            <div className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
            </div>
          </div>
        </div>
        
        {!resolved && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
            <button 
              onClick={onResolve}
              className="p-1.5 rounded-lg hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors"
              title="Resolve"
            >
              <CheckCircle className="w-3.5 h-3.5" />
            </button>
            {isAuthor && (
              <button 
                onClick={onDelete}
                className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
      
      <p className={`text-xs leading-relaxed font-medium text-slate-600 ${resolved ? 'line-through text-slate-400' : ''}`}>
        {comment.text}
      </p>
    </div>
  );
};
