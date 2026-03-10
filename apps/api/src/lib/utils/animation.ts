export function setupIntersectionObserver(
  selector: string,
  threshold = 0.1,
  rootMargin = "0px"
): void {
  if (typeof window === "undefined") return;

  const elements = document.querySelectorAll(selector);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold, rootMargin }
  );

  elements.forEach((el) => {
    el.classList.add("fade-up");
    // Read inline animation-delay style and convert to CSS custom property
    const computedStyle = (el as HTMLElement).style;
    const animationDelay = computedStyle.animationDelay;
    if (animationDelay) {
      (el as HTMLElement).style.setProperty("--animation-delay", animationDelay);
    }
    observer.observe(el);
  });
}

export function setupStaggeredReveal(
  containerSelector: string,
  itemSelector: string,
  staggerDelay = 100
): void {
  if (typeof window === "undefined") return;

  const containers = document.querySelectorAll(containerSelector);

  containers.forEach((container) => {
    const items = container.querySelectorAll(itemSelector);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            items.forEach((item, index) => {
              setTimeout(() => {
                item.classList.add("visible");
              }, index * staggerDelay);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(container);
  });
}
