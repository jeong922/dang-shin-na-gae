export const normalizeWebsiteUrl = (value: string | null) => {
  if (!value?.trim()) {
    return null;
  }

  try {
    const address = value.trim();
    const url = new URL(address.includes('://') ? address : `https://${address}`);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
};
