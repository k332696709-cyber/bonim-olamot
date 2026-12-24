/**
 * Search engines. FALSE until the owner decides to launch: no search engine may list or follow the site.
 * It controls three things together: robots.txt (everything disallowed), the sitemap (empty) and the
 * "noindex, nofollow" tag on every page. At launch, change this one line to true.
 */
export const SITE_INDEXABLE = false
