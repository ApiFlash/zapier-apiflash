const {API_BASE_URL} = require('../constants');
const {stashScreenshot} = require('../hydrators');

const inputFields = [
    {
        key: 'url',
        label: 'URL',
        type: 'string',
        required: true,
        placeholder: 'https://example.com',
        helpText:
            'The complete URL of the website to capture. It must include the protocol (`http://` or `https://`).',
    },
    {
        key: 'format',
        label: 'Format',
        type: 'string',
        required: false,
        choices: {jpeg: 'JPEG', png: 'PNG', webp: 'WebP'},
        default: 'jpeg',
        helpText: 'The image format of the captured screenshot.',
    },
    {
        key: 'width',
        label: 'Width',
        type: 'integer',
        required: false,
        helpText:
            'The width, in pixels, of the viewport to use. Between 0 and 16350, provided that Width multiplied by Height does not exceed 33177600. Defaults to 1920.',
    },
    {
        key: 'height',
        label: 'Height',
        type: 'integer',
        required: false,
        helpText:
            'The height, in pixels, of the viewport to use. Between 0 and 16350, provided that Width multiplied by Height does not exceed 33177600. Defaults to 1080. Ignored when Full Page is enabled.',
    },
    {
        key: 'full_page',
        label: 'Full Page',
        type: 'boolean',
        required: false,
        helpText: 'Capture the entire page of the target website instead of just the viewport.',
    },
    {
        key: 'scroll_page',
        label: 'Scroll Page',
        type: 'boolean',
        required: false,
        helpText:
            'Scroll through the entire page before capturing. Useful to trigger animations or lazy loaded elements.',
    },
    {
        key: 'element',
        label: 'Element',
        type: 'string',
        required: false,
        placeholder: '#header',
        helpText:
            'Capture only the first element matched by this CSS selector. Ignored when Full Page is enabled.',
    },
    {
        key: 'element_overlap',
        label: 'Element Overlap',
        type: 'boolean',
        required: false,
        helpText: 'Also capture the elements that overlap the element targeted by the Element field.',
    },
    {
        key: 'crop',
        label: 'Crop',
        type: 'string',
        required: false,
        placeholder: '10,20,50,100',
        helpText: 'Capture an area of the page defined as `left,top,width,height` in pixels.',
    },
    {
        key: 'thumbnail_width',
        label: 'Thumbnail Width',
        type: 'integer',
        required: false,
        helpText:
            'The width, in pixels, of the thumbnail to generate. Between 0 and 1920. The aspect ratio is preserved. Ignored when Full Page is enabled.',
    },
    {
        key: 'scale_factor',
        label: 'Scale Factor',
        type: 'integer',
        required: false,
        choices: {1: '1 (Standard resolution)', 2: '2 (High definition, for retina displays)'},
        helpText: 'The device scale factor to use. Defaults to 1.',
    },
    {
        key: 'quality',
        label: 'Quality',
        type: 'integer',
        required: false,
        helpText:
            'The quality of the image, between 0 and 100. Defaults to 80. Only applies to the JPEG and WebP formats.',
    },
    {
        key: 'transparent',
        label: 'Transparent Background',
        type: 'boolean',
        required: false,
        helpText: 'Capture with transparency enabled. Only works with the PNG format.',
    },
    {
        key: 'wait_until',
        label: 'Wait Until',
        type: 'string',
        required: false,
        choices: {
            dom_loaded: 'DOM loaded — the initial HTML document has been completely loaded',
            page_loaded: 'Page loaded — the whole page including dependent resources has loaded',
            network_idle: 'Network idle — the whole page has loaded and the network is idle',
        },
        default: 'page_loaded',
        helpText:
            'Wait until this criterion is satisfied before considering the page loaded. `Network idle` is the most reliable but the slowest, and is more likely to hit the 30 second limit Zapier applies to every action.',
    },
    {
        key: 'wait_until_timeout',
        label: 'Wait Until Timeout',
        type: 'integer',
        required: false,
        default: '15',
        helpText:
            'The maximum time, in seconds, to wait for the Wait Until criterion. Keep this at 20 or below: Zapier stops any action that takes more than 30 seconds.',
    },
    {
        key: 'wait_for',
        label: 'Wait For',
        type: 'string',
        required: false,
        placeholder: '#content',
        helpText:
            'Wait until this CSS selector matches an element on the page before capturing. The capture fails if nothing matches after 15 seconds.',
    },
    {
        key: 'delay',
        label: 'Delay',
        type: 'integer',
        required: false,
        helpText:
            'The delay, in seconds, to wait after the page is loaded before capturing. Between 0 and 10.',
    },
    {
        key: 'css',
        label: 'CSS',
        type: 'text',
        required: false,
        helpText: 'CSS to inject into the page before capturing the screenshot.',
    },
    {
        key: 'js',
        label: 'JavaScript',
        type: 'text',
        required: false,
        helpText: 'JavaScript to inject into the page before capturing the screenshot.',
    },
    {
        key: 'no_ads',
        label: 'No Ads',
        type: 'boolean',
        required: false,
        helpText: 'Hide ads on the captured page.',
    },
    {
        key: 'no_cookie_banners',
        label: 'No Cookie Banners',
        type: 'boolean',
        required: false,
        helpText: 'Hide cookie consent banners on the captured page.',
    },
    {
        key: 'no_tracking',
        label: 'No Tracking',
        type: 'boolean',
        required: false,
        helpText: 'Block tracking scripts on the captured page.',
    },
    {
        key: 'accept_language',
        label: 'Accept Language',
        type: 'string',
        required: false,
        placeholder: 'en-GB,en;q=0.9',
        helpText:
            'Sets the `Accept-Language` header on requests to the target URL, to capture a website in a specific language.',
    },
    {
        key: 'user_agent',
        label: 'User Agent',
        type: 'string',
        required: false,
        helpText: 'Sets the `User-Agent` header, to emulate a particular device.',
    },
    {
        key: 'headers',
        label: 'Headers',
        type: 'string',
        required: false,
        placeholder: 'Header1=value1;Header2=value2',
        helpText: 'A semicolon separated list of `name=value` header pairs to send to the target URL.',
    },
    {
        key: 'cookies',
        label: 'Cookies',
        type: 'string',
        required: false,
        placeholder: 'cookie1=value1;cookie2=value2',
        helpText: 'A semicolon separated list of `name=value` cookie pairs to send to the target URL.',
    },
    {
        key: 'extract_html',
        label: 'Extract HTML',
        type: 'boolean',
        required: false,
        helpText:
            'Extract the HTML of the page alongside the screenshot. Adds an Extracted HTML URL to the output.',
    },
    {
        key: 'extract_text',
        label: 'Extract Text',
        type: 'boolean',
        required: false,
        helpText:
            'Extract the text of the page alongside the screenshot. Adds an Extracted Text URL to the output.',
    },
    {
        key: 'ttl',
        label: 'Time to Live',
        type: 'integer',
        required: false,
        helpText:
            'Number of seconds the screenshot is cached, between 0 and 2592000. Defaults to 86400 (one day). Captures with identical parameters are served from the cache and do not count against your monthly quota.',
    },
    {
        key: 'fresh',
        label: 'Fresh',
        type: 'boolean',
        required: false,
        helpText:
            'Force a new capture instead of returning a cached screenshot. This always counts against your monthly quota.',
    },
];

const perform = async (z, bundle) => {
    // The API rejects parameters sent with an empty value, so they are dropped entirely.
    const params = Object.fromEntries(
        Object.entries(bundle.inputData).filter(
            ([, value]) => value !== undefined && value !== null && value !== '',
        ),
    );

    const response = await z.request({
        url: `${API_BASE_URL}/urltoimage`,
        params: {...params, response_type: 'json'},
    });

    const data = response.data;

    return {
        ...data,
        file: z.dehydrateFile(stashScreenshot, {url: data.url}),
    };
};

module.exports = {
    key: 'capture_screenshot',
    noun: 'Screenshot',
    display: {
        label: 'Capture Screenshot',
        description: 'Captures a screenshot of a website.',
    },
    operation: {
        inputFields,
        perform,
        // Empty values are dropped in `perform` rather than by the platform.
        cleanInputData: false,
        sample: {
            url: 'https://api.apiflash.com/v1/urltoimage/cache/q3Lx8VdN0tRkZp2Hc7YwJm4sAe9BuGfT.jpeg',
            file: 'https://zapier-dev-files.s3.amazonaws.com/cli-platform/screenshot.jpeg',
        },
        outputFields: [
            {
                key: 'url',
                label: 'Screenshot URL',
                type: 'string',
            },
            {
                key: 'file',
                label: 'Screenshot File',
                type: 'file',
            },
            {
                key: 'extracted_html',
                label: 'Extracted HTML URL',
                type: 'string',
            },
            {
                key: 'extracted_text',
                label: 'Extracted Text URL',
                type: 'string',
            },
        ],
    },
};
