import {expect, test} from '@playwright/test';

import {setupServer} from '../server';
import {waitForDialog, waitForIdlePage} from '../util';
import {createUserApi, gotoHistomics, huiLogin, huiLogout, openImage, rest, setupResources} from '../hui';

test.describe('Metadata panel tests', () => {
    setupServer();

    test('add and edit metadata', async ({page}) => {
        await setupResources(page);
        await gotoHistomics(page);
        await huiLogin(page);
        await openImage(page, 'image');

        const panel = page.locator('#h-metadata-panel');
        const keyValue = page.locator('.g-widget-metadata-header-key-value');
        const keyInput = page.locator('.g-widget-metadata-key-input');
        const valueInput = page.locator('.g-widget-metadata-value-input');
        const toggleButton = page.locator('.g-widget-metadata-toggle-button');
        const jsonEditor = page.locator('.g-json-editor');

        await test.step('No metadata to start', async () => {
            await expect(panel).toBeVisible();
            await expect(keyValue).toHaveCount(0);
        });

        await test.step('Expand the panel and add some simple metadata', async () => {
            await panel.locator('.s-panel-title-container .icon-down-open').click();
            await expect(panel.locator('.s-panel-content')).toHaveClass(/\bin\b/);
            await expect(panel.locator('.s-panel-controls .icon-up-open')).toHaveCount(1);

            const addSimple = page.locator('.g-add-simple-metadata');
            await expect(addSimple).toBeHidden();
            await page.locator('.g-widget-metadata-add-button').click();
            await expect(addSimple).toBeVisible();
            await addSimple.click();
            await expect(keyInput).toHaveCount(1);
            await expect(keyInput).toBeVisible();
            await keyInput.fill('Key');
            await valueInput.fill('Value');
            await page.locator('.g-widget-metadata-save-button').click();

            await expect(keyValue).toHaveCount(1);
            await expect(page.locator('.g-widget-metadata-row .g-widget-metadata-key')).toHaveText('Key');
            await expect(page.locator('.g-widget-metadata-row .g-widget-metadata-value')).toHaveText('Value');
        });

        await test.step('edit metadata', async () => {
            await page.locator('.g-widget-metadata-edit-button').click();
            await expect(toggleButton).toHaveCount(1);
            // 'Value' is not valid JSON, so the editor can't be converted
            await toggleButton.click();
            await expect(jsonEditor).toHaveCount(0);
            await valueInput.fill('["Value"]');
            await toggleButton.click();
            await expect(jsonEditor).toHaveCount(1);
            await toggleButton.click();
            await expect(jsonEditor).toHaveCount(0);
            await page.locator('.g-widget-metadata-save-button').click();
            await expect(jsonEditor).toHaveCount(0);
            await expect(page.locator('.g-widget-metadata-save-button')).toHaveCount(0);
            await waitForIdlePage(page);
            await expect(page.locator('.g-widget-metadata-row .g-widget-metadata-key')).toHaveText('Key');
        });

        await test.step('cancel edit', async () => {
            await page.locator('.g-widget-metadata-edit-button').click();
            await expect(toggleButton).toHaveCount(1);
            await page.locator('.g-widget-metadata-cancel-button').click();
            await expect(jsonEditor).toHaveCount(0);
            await expect(toggleButton).toHaveCount(0);
        });

        await test.step('delete', async () => {
            await page.locator('.g-widget-metadata-edit-button').click();
            await expect(toggleButton).toHaveCount(1);
            await page.locator('.g-widget-metadata-delete-button').click();
            await waitForDialog(page);
            await page.locator('#g-confirm-button').click();
            await waitForIdlePage(page);
            await expect(jsonEditor).toHaveCount(0);
            await expect(keyValue).toHaveCount(0);
            await expect(page.locator('.g-widget-metadata-row')).toHaveCount(0);
        });
    });
});

test.describe('Metadata panel edit metadata access flag', () => {
    setupServer();

    test('read-only users can edit metadata only with the flag', async ({page}) => {
        const resources = await setupResources(page);
        const imageId = resources.imageId;

        await test.step('share the image folder with read-only users', async () => {
            const item = await rest(page, `item/${imageId}`, {token: resources.userToken});
            const users: Record<string, string> = {};
            for (const login of ['noflaguser', 'flaguser']) {
                const user = await createUserApi(page, {
                    login,
                    password: 'password',
                    email: `${login}@girder.test`,
                    firstName: login,
                    lastName: 'User'
                });
                users[login] = user._id;
            }
            const access = await rest(page, `folder/${item.folderId}/access`, {token: resources.userToken});
            access.users.push({id: users.noflaguser, level: 0, flags: []});
            access.users.push({id: users.flaguser, level: 0, flags: ['edit_item_metadata']});
            await rest(page, `folder/${item.folderId}/access`, {
                method: 'PUT', token: resources.userToken, form: {access: JSON.stringify(access)}
            });
        });

        const openImageAs = async (login: string) => {
            await gotoHistomics(page);
            await huiLogin(page, login, 'password');
            await gotoHistomics(page, {image: imageId});
            await expect(page.locator('.geojs-layer.active').first()).toBeAttached();
            await expect(page.locator(`a.g-item-breadcrumb-link[data-id="${imageId}"]`)).toHaveCount(1);
            await expect(page.locator('#h-metadata-panel .g-widget-metadata-container')).toHaveCount(1);
            await waitForIdlePage(page);
        };

        await test.step('metadata cannot be edited without the flag', async () => {
            await openImageAs('noflaguser');
            await expect(page.locator('#h-metadata-panel .g-widget-metadata-add-button')).toHaveCount(0);
            await huiLogout(page);
        });

        await test.step('metadata can be added with the flag', async () => {
            await openImageAs('flaguser');
            const panel = page.locator('#h-metadata-panel');
            await expect(panel.locator('.g-widget-metadata-add-button')).toHaveCount(1);
            await panel.locator('.s-panel-title-container .icon-down-open').click();
            await expect(panel.locator('.s-panel-content')).toHaveClass(/\bin\b/);
            await panel.locator('.g-widget-metadata-add-button').click();
            await page.locator('.g-add-simple-metadata').click();
            await page.locator('.g-widget-metadata-key-input').fill('FlagKey');
            await page.locator('.g-widget-metadata-value-input').fill('FlagValue');
            await page.locator('.g-widget-metadata-save-button').click();
            await expect(page.locator('.g-widget-metadata-header-key-value')).toHaveCount(1);
            await expect(page.locator('.g-widget-metadata-row .g-widget-metadata-key')).toHaveText('FlagKey');
            const item = await rest(page, `item/${imageId}`, {token: resources.userToken});
            expect(item.meta.FlagKey).toBe('FlagValue');
        });
    });
});
