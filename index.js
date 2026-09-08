const authentication = require('./authentication');
const hydrators = require('./hydrators');
const {addAccessKey, handleApiErrors} = require('./middleware');
const captureScreenshot = require('./creates/capture-screenshot');

module.exports = {
    version: require('./package.json').version,
    platformVersion: require('zapier-platform-core').version,

    // Without this, core throws its own generic error for 429 responses before
    // `handleApiErrors` gets a chance to explain what happened.
    flags: {throwForThrottlingEarly: false},

    authentication,
    beforeRequest: [addAccessKey],
    afterResponse: [handleApiErrors],
    hydrators,

    creates: {
        [captureScreenshot.key]: captureScreenshot,
    },
};
