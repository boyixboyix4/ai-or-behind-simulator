import { BookmarkPlus, Check } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';
import { cleanVocabTerm } from '../../engine/vocab';

export interface TextSelectionVocabBarProps {
  containerRef: RefObject<HTMLElement | null>;
  disabled?: boolean;
  onCaptureTerm: (term: string) => void;
}

interface FloatingPos {
  term: string;
  top: number;
  left: number;
}

export function TextSelectionVocabBar({
  containerRef,
  disabled = false,
  onCaptureTerm,
}: TextSelectionVocabBarProps) {
  const [selection, setSelection] = useState<FloatingPos | null>(null);
  const [justSavedTerm, setJustSavedTerm] = useState<string | null>(null);

  useEffect(() => {
    if (disabled) {
      setSelection(null);
      return;
    }

    const inspectSelection = () => {
      const root = containerRef.current;
      if (!root) return;

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelection(null);
        return;
      }

      // Ignore selections inside editable form controls
      const anchorEl =
        sel.anchorNode instanceof HTMLElement
          ? sel.anchorNode
          : sel.anchorNode?.parentElement;
      if (
        !anchorEl ||
        !root.contains(anchorEl) ||
        anchorEl.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        setSelection(null);
        return;
      }

      const raw = sel.toString().replace(/\s+/g, ' ').trim();
      const cleaned = cleanVocabTerm(raw);
      if (cleaned.length < 2 || cleaned.length > 64) {
        setSelection(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setSelection(null);
        return;
      }

      const clampedLeft = Math.min(
        Math.max(16, rect.left + rect.width / 2),
        window.innerWidth - 16,
      );
      const top = rect.top > 56 ? rect.top - 44 : rect.bottom + 8;

      setSelection({
        term: cleaned,
        top,
        left: clampedLeft,
      });
    };

    const handleMouseUp = () => {
      window.setTimeout(inspectSelection, 10);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey) {
        window.setTimeout(inspectSelection, 10);
      }
    };
    const handleScroll = () => setSelection(null);

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keyup', handleKeyUp);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [containerRef, disabled]);

  const handleSaveClick = () => {
    if (!selection) return;
    const term = selection.term;
    onCaptureTerm(term);
    setJustSavedTerm(term);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
    window.setTimeout(() => {
      setJustSavedTerm((prev) => (prev === term ? null : prev));
    }, 2000);
  };

  return (
    <>
      {selection && (
        <div
          style={{
            position: 'fixed',
            top: `${selection.top}px`,
            left: `${selection.left}px`,
            transform: 'translateX(-50%)',
            zIndex: 60,
          }}
          onMouseDown={(e) => {
            // Prevent clearing browser text selection before click fires
            e.preventDefault();
          }}
        >
          <button
            type="button"
            onClick={handleSaveClick}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-700 bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg cursor-pointer whitespace-nowrap"
          >
            <BookmarkPlus className="h-3.5 w-3.5 shrink-0" />
            <span>
              Lưu từ mới:{' '}
              <strong className="font-bold">
                &ldquo;
                {selection.term.length > 28
                  ? `${selection.term.slice(0, 28)}…`
                  : selection.term}
                &rdquo;
              </strong>
            </span>
          </button>
        </div>
      )}

      {justSavedTerm && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>Đã lưu &ldquo;{justSavedTerm}&rdquo; vào Sổ từ câu này</span>
        </div>
      )}
    </>
  );
}
