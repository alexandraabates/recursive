// Scroll to a section (or the top) without putting a #hash in the address bar, so reloading
// the page always starts on the landing.
export function scrollToSection(id) {
  if (id === "top") window.scrollTo({ top: 0 });
  else document.getElementById(id)?.scrollIntoView();
}
