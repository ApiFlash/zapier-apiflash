import {describe, expect, it} from 'vitest';

import {addAccessKey} from '../middleware.js';

const bundle = {authData: {access_key: 'secret'}};

describe('addAccessKey', () => {
    it('sends the access key to the API', () => {
        const request = addAccessKey({url: 'https://api.apiflash.com/v1/urltoimage', params: {url: 'https://example.com'}}, null, bundle);
        expect(request.params).toEqual({url: 'https://example.com', access_key: 'secret'});
    });

    it('does not send the access key to cached screenshot URLs', () => {
        const url = 'https://api.apiflash.com/v1/urltoimage/cache/q3Lx8VdN0tRkZp2Hc7YwJm4sAe9BuGfT.jpeg';
        const request = addAccessKey({url, params: {}}, null, bundle);
        expect(request.params).toEqual({});
    });
});
