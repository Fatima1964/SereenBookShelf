import story from "./story.json" with { type: "json" };
export const pages = story;
export function isStoryPage(id: string) {
  return pages.some(page => String(page.number) === id);
}
