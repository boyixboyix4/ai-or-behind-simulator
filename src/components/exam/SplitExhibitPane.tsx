import { Code2, FileText, Image as ImageIcon, MessageSquareCode, Table2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Exhibit } from '../../types/exam';

export interface SplitExhibitPaneProps {
  exhibit: Exhibit;
  widthPercent: number;
  onWidthChange: (nextPercent: number) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  fontSize?: 'normal' | 'large';
  highContrast?: boolean;
}

export function SplitExhibitPane({
  exhibit,
  widthPercent,
  onWidthChange,
  containerRef,
  fontSize = 'normal',
  highContrast = false,
}: SplitExhibitPaneProps) {
  const [dragging, setDragging] = useState(false);
  const textSize = fontSize === 'large' ? 'text-base' : 'text-sm';

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const rawPct = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(62, Math.max(26, rawPct));
      onWidthChange(Math.round(clamped));
    };

    const handleUp = () => setDragging(false);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging, containerRef, onWidthChange]);

  const kindMeta = {
    scenario: { label: 'Tình huống (Scenario)', Icon: FileText },
    prompt_output: { label: 'Prompt & AI Output', Icon: MessageSquareCode },
    table: { label: 'Bảng dữ liệu (Exhibit Table)', Icon: Table2 },
    code: { label: 'Mã nguồn / Log', Icon: Code2 },
    image: { label: 'Hình ảnh minh họa', Icon: ImageIcon },
  }[exhibit.kind];

  const Icon = kindMeta.Icon;

  return (
    <>
      <aside
        style={{ ['--exhibit-w' as string]: `${widthPercent}%` }}
        className={`w-full lg:w-[var(--exhibit-w)] lg:shrink-0 lg:overflow-y-auto border-b lg:border-b-0 p-4 sm:p-5 ${
          highContrast
            ? 'border-slate-700 bg-slate-900/90 text-slate-100'
            : 'border-slate-200 bg-slate-50/90 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-slate-200/80">
          <Icon className="h-4 w-4 text-blue-600 shrink-0" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700">
            {exhibit.title || kindMeta.label}
          </h2>
        </div>

        {exhibit.kind === 'scenario' && exhibit.content && (
          <div
            className={`rounded-lg border p-4 whitespace-pre-line leading-relaxed ${textSize} ${
              highContrast
                ? 'border-slate-700 bg-slate-800 text-slate-100'
                : 'border-slate-200 bg-white text-slate-800 shadow-xs'
            }`}
          >
            {exhibit.content}
          </div>
        )}

        {exhibit.kind === 'prompt_output' && (
          <div className="space-y-3">
            {exhibit.content && (
              <p
                className={`leading-relaxed ${textSize} ${
                  highContrast ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                {exhibit.content}
              </p>
            )}
            <div
              className={`rounded-lg border overflow-hidden ${
                highContrast ? 'border-slate-700 bg-slate-800' : 'border-blue-200 bg-white shadow-xs'
              }`}
            >
              <div
                className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider border-b ${
                  highContrast
                    ? 'border-slate-700 bg-slate-800 text-blue-300'
                    : 'border-blue-100 bg-blue-50 text-blue-800'
                }`}
              >
                Initial Prompt (Câu lệnh ban đầu)
              </div>
              <div className={`p-3.5 whitespace-pre-line leading-relaxed ${textSize}`}>
                {exhibit.promptText || '(Không có nội dung prompt)'}
              </div>
            </div>

            <div
              className={`rounded-lg border overflow-hidden ${
                highContrast ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white shadow-xs'
              }`}
            >
              <div
                className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider border-b ${
                  highContrast
                    ? 'border-slate-700 bg-slate-800 text-emerald-300'
                    : 'border-slate-200 bg-slate-100 text-slate-700'
                }`}
              >
                AI Output (Kết quả AI sinh ra)
              </div>
              <div className={`p-3.5 whitespace-pre-line leading-relaxed ${textSize}`}>
                {exhibit.outputText || '(Không có nội dung output)'}
              </div>
            </div>
          </div>
        )}

        {exhibit.kind === 'table' && (
          <div className="space-y-3">
            {exhibit.content && (
              <p className={`leading-relaxed ${textSize}`}>{exhibit.content}</p>
            )}
            <div
              className={`overflow-x-auto rounded-lg border ${
                highContrast ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'
              }`}
            >
              <table className="w-full border-collapse text-left">
                {exhibit.tableHeaders && exhibit.tableHeaders.length > 0 && (
                  <thead>
                    <tr
                      className={`border-b text-xs font-semibold ${
                        highContrast
                          ? 'border-slate-700 bg-slate-800 text-slate-200'
                          : 'border-slate-200 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {exhibit.tableHeaders.map((h, i) => (
                        <th key={i} className="py-2.5 px-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody
                  className={
                    highContrast ? 'divide-y divide-slate-700' : 'divide-y divide-slate-200'
                  }
                >
                  {(exhibit.tableRows || []).map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className={`py-2.5 px-3 ${textSize}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {exhibit.kind === 'code' && (
          <div className="space-y-3">
            <pre className="rounded-lg bg-slate-950 text-slate-100 p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed border border-slate-800">
              <code>{exhibit.content || exhibit.promptText || ''}</code>
            </pre>
          </div>
        )}

        {exhibit.kind === 'image' && (
          <figure className="space-y-2">
            {exhibit.content && <p className={`leading-relaxed ${textSize}`}>{exhibit.content}</p>}
            {exhibit.imageUrl && (
              <img
                src={exhibit.imageUrl}
                alt={exhibit.imageCaption || exhibit.title || 'Exhibit image'}
                className="w-full rounded-lg border border-slate-200 object-contain max-h-[420px] bg-white"
              />
            )}
            {exhibit.imageCaption && (
              <figcaption className="text-xs text-slate-500 text-center">
                {exhibit.imageCaption}
              </figcaption>
            )}
          </figure>
        )}
      </aside>

      {/* Desktop Draggable Splitter */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Kéo để thay đổi chiều rộng khung dữ liệu"
        onPointerDown={() => setDragging(true)}
        className={`hidden lg:flex w-2 shrink-0 items-center justify-center cursor-col-resize select-none transition-colors ${
          dragging
            ? 'bg-blue-500'
            : highContrast
              ? 'bg-slate-700 hover:bg-blue-500'
              : 'bg-slate-200 hover:bg-blue-400'
        }`}
      >
        <div className="h-8 w-0.5 rounded-full bg-white/80" />
      </div>
    </>
  );
}
