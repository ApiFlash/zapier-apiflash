import {describe, expect, it} from 'vitest';
import zapier from 'zapier-platform-core';

import App from '../index.js';

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

const authData = {access_key: process.env.ACCESS_KEY};

// These tests hit the live ApiFlash API and consume screenshot quota.
describe.skipIf(!process.env.ACCESS_KEY)('capture screenshot', () => {
    it('authenticates with a valid access key', async () => {
        const response = await appTester(App.authentication.test, {authData});
        expect(response.data).toHaveProperty('limit');
    });

    it('captures a screenshot and returns a cached URL', async () => {
        const bundle = {authData, inputData: {url: 'https://example.com', width: 800, height: 600}};
        const result = await appTester(App.creates.capture_screenshot.operation.perform, bundle);

        expect(result.url).toContain('/v1/urltoimage/cache/');
        expect(result.file).toBeTypeOf('string');
    });

    it('surfaces a readable error for an invalid URL', async () => {
        const bundle = {authData, inputData: {url: 'not-a-url'}};
        await expect(
            appTester(App.creates.capture_screenshot.operation.perform, bundle),
        ).rejects.toThrow(/url/i);
    });
});
