// A size of n design pixels, for inline styles. Like every size in redesign.css it is a number of
// --u, so it follows the window with the rest of the page.
export const u = (n) => `calc(${n} * var(--u))`;
