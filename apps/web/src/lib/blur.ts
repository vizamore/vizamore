import blurMap from "@/generated/blur.json";

const map = blurMap as Record<string, string>;

/** Props for next/image: a blurred placeholder when we have one for this path. */
export function blurProps(src: string): { placeholder?: "blur"; blurDataURL?: string } {
  const url = map[src];
  return url ? { placeholder: "blur", blurDataURL: url } : {};
}
