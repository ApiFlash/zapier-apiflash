const authentication = require('./authentication');
const hydrators = require('./hydrators');
const {addAccessKey, handleApiErrors} = require('./middleware');
const captureScreenshot = require('./creates/capture-screenshot');

module.exports = {
    version: require('./package.json').version,
    platformVersion: require('zapier-platform-core').version,

    authentication,
    beforeRequest: [addAccessKey],
    afterResponse: [handleApiErrors],
    hydrators,

    creates: {
        [captureScreenshot.key]: captureScreenshot,
    },
};
