// Open the page with ?free to answer with OpenRouter's free models, so no credit is needed.
if (new URLSearchParams(location.search).has('free')) sessionStorage.setItem('free-model', 'yes');
const send = window.fetch.bind(window);
window.fetch = (url, options) => {
  if (sessionStorage.getItem('free-model') && String(url).startsWith('https://openrouter.ai/api/v1/chat/completions')) {
    options = { ...options, body: JSON.stringify({ ...JSON.parse(options.body), model: 'openrouter/free' }) };
  }
  return send(url, options);
};
