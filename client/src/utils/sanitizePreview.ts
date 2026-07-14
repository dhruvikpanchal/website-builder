export const sanitizePreviewHtml = (html: string) => {
  if (!html) return '';

  let safeHtml = html;

  // Fix common AI JS bug
  safeHtml = safeHtml.replace(/num\.toExponential\(/g, 'Number(num).toExponential(');

  return `
        <script>
        window.onerror = function(msg, src, line){
          console.log("Preview Error:", msg, "line:", line);
          return true;
        };
        </script>
        ${safeHtml}
    `;
};
