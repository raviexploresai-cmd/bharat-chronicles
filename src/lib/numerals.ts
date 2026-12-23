/** Brahmi numerals as they were written before place value: 11 is "ten" followed by "one". */
const UNITS = ['', '𑁒', '𑁓', '𑁔', '𑁕', '𑁖', '𑁗', '𑁘', '𑁙', '𑁚'];
const TENS = ['', '𑁛', '𑁜', '𑁝', '𑁞', '𑁟', '𑁠', '𑁡', '𑁢', '𑁣'];
export const brahmi = (n: number) => TENS[Math.floor(n / 10)] + UNITS[n % 10];
