// Sizes are given in pixels at the browser's normal letter size, 16, and grow with the page's own.

/** 44 -> "2.75rem" */
export const rem = (px: number) => `${px / 16}rem`;

/** How much larger than normal the page's letters are. Only in a browser. */
export const rootScale = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
