// ==UserScript==
// @name         Letterboxd -> Seerr
// @namespace    https://github.com/nichtlegacy
// @version      2026.05.14.2235
// @description  Adds a native-looking link to Letterboxd film pages that opens the matching movie in Seerr.
// @match        https://letterboxd.com/film/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
    'use strict';

    const DEFAULT_SEERR_BASE_URL = 'https://seerr.example.com';
    const SEERR_GITHUB_ICON_URL = 'https://raw.githubusercontent.com/seerr-team/seerr/develop/public/os_icon.svg';
    const STORAGE_KEY = 'seerrBaseUrl';
    const ROW_ID = 'tm-letterboxd-to-seerr-row';
    const FALLBACK_ID = 'tm-letterboxd-to-seerr-fallback';

    function normalizeBaseUrl(url) {
        return (url || '').trim().replace(/\/+$/, '');
    }

    function getSeerrBaseUrl() {
        return normalizeBaseUrl(GM_getValue(STORAGE_KEY, DEFAULT_SEERR_BASE_URL));
    }

    function setSeerrBaseUrl() {
        const currentValue = getSeerrBaseUrl();
        const input = window.prompt('Enter your Seerr base URL:', currentValue);
        if (input === null) return;

        const normalized = normalizeBaseUrl(input);
        if (!normalized) {
            window.alert('No valid Seerr URL was provided.');
            return;
        }

        GM_setValue(STORAGE_KEY, normalized);
        injectSeerrEntry();
    }

    function resetSeerrBaseUrl() {
        GM_deleteValue(STORAGE_KEY);
        injectSeerrEntry();
    }

    function getTmdbData() {
        const body = document.body;
        if (!body) return null;
        if (body.dataset.type !== 'film') return null;

        const tmdbId = body.dataset.tmdbId;
        const tmdbType = body.dataset.tmdbType;

        if (!tmdbId || !tmdbType) return null;
        if (tmdbType !== 'movie') return null;

        return { tmdbId, tmdbType };
    }

    function getHeadline() {
        return (
            document.querySelector('h1.headline-1.primaryname') ||
            document.querySelector('h1.primaryname') ||
            document.querySelector('section#featured-film-header h1') ||
            document.querySelector('h1')
        );
    }

    function buildSeerrUrl() {
        const tmdbData = getTmdbData();
        if (!tmdbData) return null;

        const seerrBaseUrl = getSeerrBaseUrl();
        if (!seerrBaseUrl) return null;

        return `${seerrBaseUrl}/${tmdbData.tmdbType}/${tmdbData.tmdbId}`;
    }

    function ensureStyles() {
        if (document.getElementById('tm-letterboxd-to-seerr-styles')) return;

        const style = document.createElement('style');
        style.id = 'tm-letterboxd-to-seerr-styles';
        style.textContent = `
            #${ROW_ID} {
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            }

            #${ROW_ID} .tm-seerr-link,
            #${FALLBACK_ID} {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                color: rgb(187, 204, 221);
                text-decoration: none;
                text-align: center;
                font-family: GraphikWeb, -apple-system, "system-ui", "Segoe UI", "Hiragino Sans", Meiryo, sans-serif, ColorEmoji;
                font-size: 13px;
                font-weight: 400;
                line-height: 18px;
            }

            #${ROW_ID} .tm-seerr-link {
                padding: 10px 0;
                width: 100%;
            }

            #${ROW_ID} .tm-seerr-link:hover,
            #${FALLBACK_ID}:hover {
                color: #ffffff;
            }

            #${ROW_ID} .menuitem {
                display: flex;
                justify-content: center;
            }

            #${ROW_ID} .tm-seerr-icon-shell,
            #${FALLBACK_ID} .tm-seerr-icon-shell {
                width: 22px;
                height: 22px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                flex: 0 0 auto;
            }

            #${ROW_ID} .tm-seerr-icon,
            #${FALLBACK_ID} .tm-seerr-icon {
                width: 22px;
                height: 22px;
                display: block;
                object-fit: contain;
            }

            #${ROW_ID} .tm-seerr-label,
            #${FALLBACK_ID} .tm-seerr-label {
                color: inherit;
                font: inherit;
                letter-spacing: normal;
            }

            #${FALLBACK_ID} {
                margin-top: 8px;
            }
        `;

        document.head.appendChild(style);
    }

    function createLinkContent() {
        const fragment = document.createDocumentFragment();
        const iconShell = document.createElement('span');
        iconShell.className = 'tm-seerr-icon-shell';

        const icon = document.createElement('img');
        icon.className = 'tm-seerr-icon';
        icon.src = SEERR_GITHUB_ICON_URL;
        icon.alt = 'Seerr';

        const label = document.createElement('span');
        label.className = 'tm-seerr-label';
        label.textContent = 'Open in Seerr';

        iconShell.appendChild(icon);
        fragment.append(iconShell, label);

        return fragment;
    }

    function createPanelRow(url) {
        const item = document.createElement('li');
        item.id = ROW_ID;
        item.className = 'row-fill';

        const menuItem = document.createElement('div');
        menuItem.className = 'menuitem -trigger';
        menuItem.setAttribute('role', 'none');

        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = `Open ${url}`;
        link.className = 'tm-seerr-link';
        link.setAttribute('role', 'menuitem');
        link.appendChild(createLinkContent());

        menuItem.appendChild(link);
        item.appendChild(menuItem);

        return item;
    }

    function createFallbackLink(url) {
        const link = document.createElement('a');
        link.id = FALLBACK_ID;
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = `Open ${url}`;
        link.appendChild(createLinkContent());
        return link;
    }

    function removeExistingEntries() {
        document.getElementById(ROW_ID)?.remove();
        document.getElementById(FALLBACK_ID)?.remove();
    }

    function injectSeerrEntry() {
        const seerrUrl = buildSeerrUrl();
        if (!seerrUrl) return;

        ensureStyles();
        removeExistingEntries();

        const panel = document.querySelector('#userpanel .js-actions-panel');
        if (panel) {
            panel.prepend(createPanelRow(seerrUrl));
            return;
        }

        const headline = getHeadline();
        if (!headline) return;
        headline.insertAdjacentElement('afterend', createFallbackLink(seerrUrl));
    }

    GM_registerMenuCommand('Set Seerr URL', setSeerrBaseUrl);
    GM_registerMenuCommand('Reset Seerr URL', resetSeerrBaseUrl);

    injectSeerrEntry();

    const observer = new MutationObserver(() => {
        if (!document.getElementById(ROW_ID) && !document.getElementById(FALLBACK_ID)) {
            injectSeerrEntry();
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
})();
