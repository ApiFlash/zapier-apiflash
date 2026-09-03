# zapier-apiflash

Zapier integration for [ApiFlash](https://apiflash.com), a screenshot API built on top of headless Chrome. It lets you capture screenshots of any website from your Zaps.

## Actions

### Capture Screenshot

Captures a screenshot of a website and returns:

- **Screenshot URL** — a cached URL for the image, valid for the configured Time to Live. Use it in any step that accepts a URL.
- **Screenshot File** — the image itself, loaded on demand. Use it in steps that expect a file, such as Gmail attachments, Google Drive, Dropbox or Slack uploads.
- **Extracted HTML URL** / **Extracted Text URL** — present when Extract HTML or Extract Text is enabled.

Supported options include image format, viewport size, full page capture, element capture, crop, quality, delay, wait conditions, CSS/JS injection, ad/cookie-banner/tracker blocking, custom headers and cookies and caching TTL. See the [ApiFlash documentation](https://apiflash.com/documentation) for details on each parameter.

## Authentication

You need an ApiFlash access key:

1. Sign up at [apiflash.com](https://apiflash.com). The free plan includes 100 screenshots per month.
2. Copy your access key from the [dashboard](https://apiflash.com/dashboard/access_keys).
3. In Zapier, connect a new ApiFlash account and paste your access key.

The key is validated against the quota endpoint, which does not consume a screenshot.

## Development

Requires Node.js 22.

```bash
npm install
npx zapier-platform login
npx zapier-platform validate
npm test                      # set ACCESS_KEY first; these tests consume quota
npx zapier-platform push
```

`npx zapier-platform link` associates this directory with the registered integration. `npx zapier-platform register "ApiFlash"` creates it the first time.

### The 30 second limit

Zapier stops any action that runs for more than 30 seconds. A capture with `wait_until` set to `network_idle` and a high `wait_until_timeout` can exceed that, so this integration defaults to `page_loaded` with a 15 second timeout. Raise those values carefully.

## License

[MIT](LICENSE.md)
