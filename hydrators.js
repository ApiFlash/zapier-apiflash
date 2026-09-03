// Cached screenshot URLs expire after the TTL, so the file is stashed on Zapier's side
// when a later step actually needs it.
const stashScreenshot = (z, bundle) =>
    z.stashFile(z.request({url: bundle.inputData.url, raw: true}));

module.exports = {stashScreenshot};
