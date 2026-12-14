export function shareLinks(title: string, url: string) {
  const subject = encodeURIComponent(title);
  const link = encodeURIComponent(url);
  return {
    LinkedIn: "https://www.linkedin.com/sharing/share-offsite/?url=" + link,
    X: "https://x.com/intent/tweet?text=" + subject + "&url=" + link,
    Email: "mailto:?subject=" + subject + "&body=" + link,
  };
}
