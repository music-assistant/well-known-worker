// Serves music-assistant.io/.well-known/* from www.music-assistant.io so that
// iOS (AASA) and Android (assetlinks.json) app-link verification gets a 200
// on the bare domain instead of Netlify's 301 to www.
export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = "www.music-assistant.io";
    return fetch(url.toString(), request);
  },
};
