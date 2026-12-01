const addAccessKey = (request, z, bundle) => {
    const accessKey = bundle.authData && bundle.authData.access_key;
    // Cached screenshot URLs carry a token that grants access to that one file,
    // so the access key is only sent to the API endpoints themselves.
    if (!accessKey || request.url.includes('/urltoimage/cache/')) {
        return request;
    }
    request.params = {...request.params, access_key: accessKey};
    return request;
};

// ApiFlash reports failures as a JSON object with an `error_message`, a JSON map of
// field names to validation messages, or a plain text body, depending on the failure.
const extractErrorMessage = (response) => {
    // Reading `response.content` throws when the request was made with `raw: true`,
    // which is how the hydrator downloads the screenshot file.
    if (response.request.raw) {
        return {
            message: `The screenshot could not be downloaded (HTTP ${response.status}). It may have expired, in which case capturing it again with a longer Time to Live helps.`,
            code: 'screenshot_unavailable',
        };
    }

    const data = response.data;

    if (data && typeof data === 'object') {
        if (typeof data.error_message === 'string') {
            return {message: data.error_message, code: data.error_type};
        }
        const fieldErrors = Object.entries(data)
            .filter(([, messages]) => Array.isArray(messages))
            .map(([field, messages]) => `${field}: ${messages.join(' ')}`);
        if (fieldErrors.length) {
            return {message: fieldErrors.join(' '), code: 'invalid_parameters'};
        }
    }

    const content = (response.content || '').trim();
    return {message: content || `ApiFlash returned a ${response.status} response.`};
};

const handleApiErrors = (response, z) => {
    if (response.status < 400) {
        return response;
    }

    const {message, code} = extractErrorMessage(response);

    if (response.status === 401) {
        // The API returns "No access key was provided" for both a missing and an invalid
        // key, which is always misleading here because a key is always sent.
        throw new z.errors.ExpiredAuthError(
            'Your ApiFlash access key was rejected. It may have been revoked or regenerated. Reconnect your ApiFlash account with a key from https://apiflash.com/dashboard/access_keys.',
        );
    }
    if (response.status === 402) {
        throw new z.errors.Error(
            'Your ApiFlash quota is used up for the current period. Upgrade your plan at https://apiflash.com/dashboard/subscription to keep capturing screenshots.',
            'quota_exceeded',
            response.status,
        );
    }
    if (response.status === 429) {
        // The API throttles on the number of failed captures over the past hour.
        throw new z.errors.ThrottledError(message, 3600);
    }

    throw new z.errors.Error(message, code || 'capture_failed', response.status);
};

module.exports = {addAccessKey, handleApiErrors};
