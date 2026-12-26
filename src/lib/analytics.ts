import { pageview } from "@vercel/analytics";

/**
 * Quiz steps are counted as page views, not custom events, because custom
 * events need a paid Vercel plan. They show up under Pages in Web Analytics:
 *
 *   /quiz/question-1 … /quiz/question-11
 *   /quiz/result/<type or steady>
 *   /quiz/get-plan/<type>            the signup button was clicked
 */
export function countStep(path: string) {
  // The first question renders before <Analytics /> has set up its queue. This is
  // the same queue, made early, so that first view isn't dropped.
  window.va ??= (...params) => {
    (window.vaq ??= []).push(params as [string, unknown?]);
  };
  pageview({ route: path, path });
}
