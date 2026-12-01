/** Focus after menu collapse; preserve the viewport when the heading is visible. */
export function focusAdminHeading(): void {
  const heading = document.querySelector<HTMLHeadingElement>('main h1');
  const workspace = document.querySelector<HTMLElement>('.admin-workspace');
  if (!heading || !workspace) return;
  heading.focus({ preventScroll: true });
  const banner = document.querySelector<HTMLElement>('.demo-banner');
  // The banner is static in short viewports, where it needs no reserved clearance.
  const bannerBottom = banner && getComputedStyle(banner).position === 'sticky'
    ? Math.max(0, banner.getBoundingClientRect().bottom) : 0;
  const clearance = bannerBottom + (parseFloat(getComputedStyle(heading).scrollMarginTop) || 0);
  const bounds = heading.getBoundingClientRect();
  if (bounds.top < clearance || bounds.bottom > window.innerHeight) {
    // Include the simulation notice and detail back link, which precede the h1.
    // Instant movement respects reduced motion without introducing smooth scrolling.
    window.scrollTo({ top: Math.max(0, window.scrollY + workspace.getBoundingClientRect().top - clearance), behavior: 'instant' });
  }
}
