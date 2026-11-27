// Review build image loader: a static host can't resize images, so serve the
// original file, prefixed with the GitHub Pages sub-path when there is one.
export default function demoImageLoader({ src }: { src: string; width: number; quality?: number }) {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}`;
}
