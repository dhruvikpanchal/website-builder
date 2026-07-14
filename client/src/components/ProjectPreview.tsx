import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Project } from '../types';
import { iframeScript } from '../data/assets';
import EditerPanel from '../components/EditerPanel';
import LoaderSteps from './LoaderSteps';
import { sanitizePreviewHtml } from '../utils/sanitizePreview.ts';

interface ProjectPreviewProps {
  project: Project;
  isGenerating: boolean;
  device: 'desktop' | 'tablet' | 'phone';
  showEditorPanel: boolean;
}

export interface ProjectPreviewRef {
  getCode: () => string | undefined;
}

const ProjectPreview = forwardRef<ProjectPreviewRef, ProjectPreviewProps>(
  ({ project, isGenerating, device = 'desktop', showEditorPanel = true }, _ref) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [selectedElement, setSelectedElement] = useState<any>(null);

    const resolution = {
      phone: 'w-[412px]',
      tablet: 'w-[768px]',
      desktop: 'w-full',
    };

    useImperativeHandle(_ref, () => ({
      getCode: () => {
        const doc = iframeRef.current?.contentDocument;
        if (!doc) return undefined;

        // [1] Remove our selections class / attributes / outline from all elements
        doc
          .querySelectorAll('.ai-selected-element , [data-ai-selected]')
          .forEach((el) => {
            el.classList.remove('ai-selected-element');
            el.removeAttribute('data-ai-selected');
            (el as HTMLElement).style.outline = '';
          });

        // [2] Remove injected style + script from the document
        const previewScript = doc.getElementById('ai-preview-script');
        if (previewScript) previewScript.remove();

        const previewStyle = doc.getElementById('ai-preview-style');
        if (previewStyle) previewStyle.remove();

        // [3] Get clean HTML
        const html = doc.documentElement.outerHTML;

        return html;
      },
    }));

    useEffect(() => {
      const handleMessage = (event: MessageEvent) => {
        if (event.data.type === 'ELEMENT_SELECTED') {
          setSelectedElement(event.data.payload);
        } else if (event.data.type === 'CLEAR_SELECTION') {
          setSelectedElement(null);
        }
      };

      window.addEventListener('message', handleMessage);
      return () => {
        window.removeEventListener('message', handleMessage);
      };
    }, []);

    const handleUpdate = (updates: any) => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'UPDATE_ELEMENT',
            payload: updates,
          },
          '*',
        );
      }
    };

    const injectPreview = (html: string) => {
      if (!html) return '';

      let modifiedHtml = html;
      // Inject Chart.js if missing
      if (
        modifiedHtml.includes('Chart') &&
        !modifiedHtml.toLowerCase().includes('chart.js')
      ) {
        const chartScript =
          '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>\n';
        if (modifiedHtml.includes('</head>')) {
          modifiedHtml = modifiedHtml.replace('</head>', chartScript + '</head>');
        } else if (modifiedHtml.includes('<body>')) {
          modifiedHtml = modifiedHtml.replace('<body>', '<body>\n' + chartScript);
        } else {
          modifiedHtml = chartScript + modifiedHtml;
        }
      }

      if (!showEditorPanel) return modifiedHtml;

      const editorScript = `
        <script>
        document.addEventListener("click", function(e) {
          e.preventDefault();
          e.stopPropagation();

          const el = e.target;
          const computed = window.getComputedStyle(el);

          window.parent.postMessage({
            type: "ELEMENT_SELECTED",
            payload: {
              tagName: el.tagName,
              className: el.className,
              text: el.innerText,
              styles: {
                padding: computed.padding,
                margin: computed.margin,
                backgroundColor: el.style.backgroundColor || computed.backgroundColor,
color: el.style.color || computed.color,
                fontSize: computed.fontSize,
                fontWeight: computed.fontWeight,
                textAlign: computed.textAlign
              }
            }
          }, "*");
        });
        </script>
        `;

      if (modifiedHtml.includes('</body>')) {
        return modifiedHtml.replace('</body>', editorScript + iframeScript + '</body>');
      } else {
        return modifiedHtml + editorScript + iframeScript;
      }
    };

    return (
      <div className="relative rounded-lg h-full bg-gray-900 flex-1 overflow-hidden max-sm:ml-2 no-scrollbar">
        {project.current_code ? (
          <>
            <iframe
              ref={iframeRef}
              srcDoc={injectPreview(sanitizePreviewHtml(project.current_code))}
              className={`${resolution[device]} h-full border-none bg-white mx-auto transition-all`}
              title={project.name}
            />
            {showEditorPanel && selectedElement && (
              <EditerPanel
                selectedElement={selectedElement}
                onClose={() => {
                  setSelectedElement(null);
                  if (iframeRef.current?.contentWindow) {
                    iframeRef.current.contentWindow.postMessage(
                      {
                        type: 'CLEAR_SELECTION_REQUEST',
                      },
                      '*',
                    );
                  }
                }}
                onUpdate={handleUpdate}
              />
            )}
          </>
        ) : (
          isGenerating && (
            <div className="h-full flex items-center justify-center">
              <LoaderSteps />
            </div>
          )
        )}
      </div>
    );
  },
);

export default ProjectPreview;
