(function () {
  function textOf(el) {
    return (el?.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function detectPlatform(href) {
    const h = href.toLowerCase();
    if (h.includes('linkedin.com')) return 'linkedin';
    if (h.includes('naukri.com')) return 'naukri';
    if (h.includes('instahyre.com')) return 'instahyre';
    if (h.includes('indeed.com')) return 'indeed';
    return null;
  }

  function extractLinkedIn() {
    const title =
      textOf(document.querySelector('.job-details-jobs-unified-top-card__job-title')) ||
      textOf(document.querySelector('h1'));
    const company =
      textOf(
        document.querySelector(
          '.job-details-jobs-unified-top-card__company-name a, .job-details-jobs-unified-top-card__company-name',
        ),
      ) || '';
    const location =
      textOf(
        document.querySelector(
          '.job-details-jobs-unified-top-card__tertiary-description-container, .jobs-unified-top-card__bullet',
        ),
      ) || '';
    const description =
      textOf(document.querySelector('#job-details, .jobs-description__content')) ||
      textOf(document.querySelector('main'));
    return { title, companyName: company, locationText: location, descriptionText: description };
  }

  function extractNaukri() {
    const title =
      textOf(document.querySelector('h1.styles_jd-header-title__rZwM1, h1')) || '';
    const company =
      textOf(document.querySelector('a.styles_jd-header-comp-name__MvqAI, .jd-header-comp-name a')) ||
      '';
    const location =
      textOf(document.querySelector('.styles_jhc__location__W_pVs, .locWdth')) || '';
    const description =
      textOf(document.querySelector('.styles_JDC__dang-inner-html__T2gJj, .dang-inner-html')) ||
      textOf(document.querySelector('main'));
    return { title, companyName: company, locationText: location, descriptionText: description };
  }

  function extractInstahyre() {
    const title = textOf(document.querySelector('h1')) || '';
    const company =
      textOf(document.querySelector('.employer-name, a[href*="/company/"]')) || '';
    const location =
      textOf(document.querySelector('.job-locations, .location')) || '';
    const description =
      textOf(document.querySelector('.job-description, #job-description, main')) || '';
    return { title, companyName: company, locationText: location, descriptionText: description };
  }

  function extractIndeed() {
    const title =
      textOf(document.querySelector('h1.jobsearch-JobInfoHeader-title, h2.jobTitle, h1')) ||
      '';
    const company =
      textOf(
        document.querySelector(
          '[data-company-name], .jobsearch-InlineCompanyRating a, .css-1saizt3',
        ),
      ) || '';
    const location =
      textOf(document.querySelector('[data-testid="job-location"], .jobsearch-JobInfoHeader-subtitle div')) ||
      '';
    const description =
      textOf(document.querySelector('#jobDescriptionText, .jobsearch-JobComponent-description')) ||
      textOf(document.querySelector('main'));
    return { title, companyName: company, locationText: location, descriptionText: description };
  }

  function extract() {
    const platformKey = detectPlatform(location.href);
    if (!platformKey) {
      return { ok: false, error: 'Unsupported host' };
    }
    let fields;
    if (platformKey === 'linkedin') fields = extractLinkedIn();
    else if (platformKey === 'naukri') fields = extractNaukri();
    else if (platformKey === 'instahyre') fields = extractInstahyre();
    else fields = extractIndeed();

    const descriptionText = (fields.descriptionText || '').slice(0, 50000);
    if (!descriptionText || descriptionText.length < 40) {
      return {
        ok: false,
        error: 'Could not read enough visible job text. Open the full job detail view.',
      };
    }

    return {
      ok: true,
      payload: {
        platformKey,
        sourceUrl: location.href.split('#')[0],
        applyUrl: location.href.split('#')[0],
        title: (fields.title || '').slice(0, 300) || undefined,
        companyName: (fields.companyName || '').slice(0, 200) || undefined,
        locationText: (fields.locationText || '').slice(0, 200) || undefined,
        descriptionText,
      },
    };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'VEYRON_EXTRACT_JOB') {
      sendResponse(extract());
      return true;
    }
    return false;
  });
})();
