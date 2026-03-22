/** Estilos injetados no host (evita dependência de ?inline no bundle IIFE) */
export const INJECTED_HIGHLIGHT_CSS = `
mark.pg-hl {
  border-radius: 2px;
  padding: 0 1px;
  font: inherit;
  line-height: inherit;
}
mark.pg-hl--email {
  background-color: rgba(37, 99, 235, 0.28);
  outline: 1px solid rgba(37, 99, 235, 0.45);
}
mark.pg-hl--ssn {
  background-color: rgba(220, 38, 38, 0.25);
  outline: 1px solid rgba(220, 38, 38, 0.45);
}
mark.pg-hl--credit-card {
  background-color: rgba(124, 58, 237, 0.22);
  outline: 1px solid rgba(124, 58, 237, 0.4);
}
mark.pg-hl--phone {
  background-color: rgba(5, 150, 105, 0.22);
  outline: 1px solid rgba(5, 150, 105, 0.4);
}
html.pageguard-hl-hidden mark.pg-hl {
  background: transparent !important;
  outline: none !important;
  box-shadow: none !important;
}
`.trim();
