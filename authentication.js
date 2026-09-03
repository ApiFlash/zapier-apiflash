const {API_BASE_URL} = require('./constants');

// Only the last four characters, so users can tell connections apart without the key
// being readable in plain text on Zapier.
const connectionLabel = (z, bundle) =>
    `Access key ending in ${bundle.authData.access_key.slice(-4)}`;

module.exports = {
    type: 'custom',
    fields: [
        {
            key: 'access_key',
            label: 'Access Key',
            type: 'password',
            required: true,
            helpText:
                'Your ApiFlash access key, available in your [ApiFlash dashboard](https://apiflash.com/dashboard/access_keys). Signing up is free and includes 100 screenshots per month.',
        },
    ],
    // The quota endpoint validates the key without consuming a screenshot.
    test: {
        url: `${API_BASE_URL}/urltoimage/quota`,
    },
    connectionLabel,
};
