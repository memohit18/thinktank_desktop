(function () {
  const JUNK_HEADING =
    /^(qualifications|match overview|job details|full job description|benefits|show more|apply now|hiring insights|people also searched|similar jobs|save job|report job)\b/i;
  const LOCATION_LIKE =
    /^(remote|hybrid|onsite|on-site|work from home|wfh|india|bangalore|bengaluru|delhi|noida|gurgaon|gurugram|mumbai|pune|hyderabad|chennai|kolkata|ahmedabad|jaipur|indiranagar)(\b|$)/i;

  function textOf(el) {
    if (!el) return '';
    // innerText keeps visual word breaks better than textContent on Indeed cards
    return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function isLocationLike(value) {
    if (!value) return false;
    const v = value.trim();
    if (LOCATION_LIKE.test(v)) return true;
    if (/^remote\b/i.test(v) && v.length < 80) return true;
    return false;
  }

  function attrOf(el, name) {
    return (el?.getAttribute?.(name) || '').trim();
  }

  function firstMatching(selectors, { reject = null } = {}) {
    for (const selector of selectors) {
      for (const el of document.querySelectorAll(selector)) {
        const value =
          attrOf(el, 'title') ||
          attrOf(el, 'aria-label') ||
          textOf(el);
        if (!value) continue;
        if (reject && reject.test(value)) continue;
        return value;
      }
    }
    return '';
  }

  function metaContent(propertyOrName) {
    const el =
      document.querySelector(`meta[property="${propertyOrName}"]`) ||
      document.querySelector(`meta[name="${propertyOrName}"]`);
    return (el?.getAttribute('content') || '').trim();
  }

  function detectPlatform(href) {
    const h = href.toLowerCase();
    if (h.includes('linkedin.com')) return 'linkedin';
    if (h.includes('naukri.com')) return 'naukri';
    if (h.includes('instahyre.com')) return 'instahyre';
    if (h.includes('indeed.com')) return 'indeed';
    return null;
  }

  function expandCollapsedIndeed() {
    const buttons = Array.from(
      document.querySelectorAll('button, a, [role="button"]'),
    );
    for (const btn of buttons) {
      const label = textOf(btn).toLowerCase();
      if (
        label === 'show more' ||
        label.includes('show more') ||
        label.includes('see more')
      ) {
        try {
          btn.click();
        } catch {
          /* ignore */
        }
      }
    }
  }

  /** Indeed document.title is often: "Role - Company - Location | Indeed.com" */
  function parseIndeedDocumentTitle() {
    const raw = (document.title || '')
      .replace(/\s*\|\s*Indeed\.com\s*$/i, '')
      .replace(/\s*-\s*Indeed\.com\s*$/i, '')
      .trim();
    if (!raw || JUNK_HEADING.test(raw)) return null;

    const parts = raw
      .split(/\s+-\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length >= 3) {
      const maybeCompany = parts[1];
      const maybeLocation = parts[2];
      if (isLocationLike(maybeCompany) && !isLocationLike(maybeLocation)) {
        return {
          title: parts[0],
          companyName: maybeLocation,
          locationText: maybeCompany,
        };
      }
      return {
        title: parts[0],
        companyName: isLocationLike(maybeCompany) ? '' : maybeCompany,
        locationText: isLocationLike(maybeCompany)
          ? maybeCompany
          : maybeLocation,
      };
    }
    if (parts.length === 2) {
      const second = parts[1];
      if (isLocationLike(second)) {
        return { title: parts[0], companyName: '', locationText: second };
      }
      return { title: parts[0], companyName: second, locationText: '' };
    }
    return { title: raw, companyName: '', locationText: '' };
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
    expandCollapsedIndeed();
    const fromTitle = parseIndeedDocumentTitle();
    const ogTitle = metaContent('og:title').replace(/\s*[|\-]\s*Indeed.*$/i, '').trim();

    let title = firstMatching(
      [
        '[data-testid="jobsearch-JobInfoHeader-title"]',
        'h1.jobsearch-JobInfoHeader-title',
        'h2.jobsearch-JobInfoHeader-title',
        '.jobsearch-JobInfoHeader-title span',
        '.jobsearch-JobInfoHeader-title',
        '[data-testid="simpler-job-title"]',
        'h2.jobTitle span[title]',
        'h2.jobTitle',
        '.jobsearch-JobInfoHeader h1',
        '.jobsearch-JobInfoHeader h2',
      ],
      { reject: JUNK_HEADING },
    );

    if (!title && ogTitle && !JUNK_HEADING.test(ogTitle)) {
      title = ogTitle.split(/\s+-\s+/)[0].trim();
    }
    if (!title && fromTitle?.title) title = fromTitle.title;

    // Never accept match-overview chrome as the title
    if (title && JUNK_HEADING.test(title)) {
      title = fromTitle?.title || '';
    }

    let companyName = firstMatching([
      '[data-testid="inlineHeader-companyName"] a',
      '[data-testid="inlineHeader-companyName"]',
      '[data-company-name="true"]',
      '[data-company-name]',
      '[data-testid="company-name"]',
      'a[data-tn-element="companyName"]',
      '.jobsearch-InlineCompanyRating a',
      '.jobsearch-CompanyInfoContainer a',
      '.jobsearch-JobInfoHeader-subtitle a',
      '[data-testid="jobsearch-InlineCompanyRating-companyHeader"] a',
      'a[href*="/cmp/"]',
      // India / simpler view company link near header
      '.jobsearch-JobInfoHeader a[href*="company"]',
      'div[data-testid="jobsearch-CompanyInfoContainer"] a',
    ]);
    if (companyName && isLocationLike(companyName)) companyName = '';
    if (!companyName && fromTitle?.companyName && !isLocationLike(fromTitle.companyName)) {
      companyName = fromTitle.companyName;
    }
    // Visible company name often sits as a plain link under the title with company branding
    if (!companyName) {
      const headerLinks = Array.from(
        document.querySelectorAll(
          '.jobsearch-JobInfoHeader a, [data-testid="jobsearch-JobInfoHeader-title"] ~ * a, h1 ~ a, h2 ~ a',
        ),
      );
      for (const link of headerLinks) {
        const href = (link.getAttribute('href') || '').toLowerCase();
        const label = textOf(link);
        if (!label || label.length > 80) continue;
        if (isLocationLike(label) || JUNK_HEADING.test(label)) continue;
        if (
          href.includes('/cmp/') ||
          href.includes('company') ||
          href.includes('/cmp?') ||
          (!href.includes('viewjob') && !href.includes('apply'))
        ) {
          // Prefer InterviewSparrow-style names over nav chrome
          if (!/indeed|sign in|help|cookies|privacy|employer/i.test(label)) {
            companyName = label;
            break;
          }
        }
      }
    }

    let locationText = firstMatching([
      '[data-testid="job-location"]',
      '[data-testid="inlineHeader-companyLocation"]',
      '[data-testid="jobsearch-JobInfoHeader-companyLocation"]',
      '[data-testid="job-location-and-pay"]',
      '.jobsearch-JobInfoHeader-subtitle > div:last-child',
      '.css-1f4r49n', // common Indeed location class (may change)
    ]);
    if (!locationText && fromTitle?.locationText) {
      locationText = fromTitle.locationText;
    }
    if (!locationText && isLocationLike(fromTitle?.companyName || '')) {
      locationText = fromTitle.companyName;
    }
    // Prefer a short "Remote" token from header chips when location selectors miss
    if (!locationText) {
      const chip = firstMatching(
        [
          '[data-testid="attribute-location"]',
          '.jobsearch-JobDescriptionSection-sectionItem',
        ],
        { reject: /qualification|typescript|aws|salary|₹|\$/i },
      );
      if (chip && /remote|hybrid|onsite|work from home|india|bangalore|delhi|mumbai|pune|hyderabad/i.test(chip)) {
        locationText = chip;
      }
    }

    // Description: prefer the real JD node only (not the whole right pane / match overview)
    let descriptionText = firstMatching([
      '#jobDescriptionText',
      '[data-testid="jobsearch-JobComponent-description"] #jobDescriptionText',
      '.jobsearch-JobComponent-description #jobDescriptionText',
      '.jobsearch-jobDescriptionText',
      '#jobDescriptionSection',
      '[data-testid="jobsearch-JobComponent-description"]',
      '.jobsearch-JobComponent-description',
    ]);

    if (descriptionText.length < 80) {
      const jdBlock = document.querySelector(
        '#jobDescriptionText, [id*="jobDescriptionText"], [id*="job-description"], .jobsearch-JobComponent-description, [data-testid="jobsearch-JobComponent-description"]',
      );
      descriptionText = textOf(jdBlock);
    }

    // Indeed India often labels a section "Full job description" without stable IDs
    if (descriptionText.length < 80) {
      const headings = Array.from(
        document.querySelectorAll('h2, h3, div[role="heading"], [class*="heading"]'),
      );
      for (const heading of headings) {
        if (!/^full job description$/i.test(textOf(heading))) continue;
        let node = heading.nextElementSibling;
        const chunks = [];
        while (node && chunks.join(' ').length < 20000) {
          const t = textOf(node);
          if (t && !/^match overview|^qualifications:/i.test(t)) chunks.push(t);
          node = node.nextElementSibling;
        }
        // Also try parent container text after the heading
        if (chunks.join(' ').length < 80 && heading.parentElement) {
          const parentText = textOf(heading.parentElement);
          const cut = parentText.replace(/^[\s\S]*?Full job description\s*/i, '').trim();
          if (cut.length > chunks.join(' ').length) {
            descriptionText = cut;
            break;
          }
        }
        if (chunks.join(' ').length >= 80) {
          descriptionText = chunks.join('\n');
          break;
        }
      }
    }

    // Last resort: grab main job pane text and strip chrome sections
    if (descriptionText.length < 80) {
      const pane = document.querySelector(
        '#jobsearch-ViewjobPaneWrapper, .jobsearch-RightPane, [class*="JobComponent"], main',
      );
      let paneText = textOf(pane);
      paneText = paneText
        .replace(/^[\s\S]*?Full job description\s*/i, '')
        .replace(/Match overview[\s\S]*?(?=Full job description|What you'll|About the|Responsibilities|$)/i, '')
        .replace(/Qualifications:\s*\d+\s*of\s*\d+[\s\S]*?(?=Full job description|What you'll|About the|$)/i, '')
        .trim();
      if (paneText.length > descriptionText.length) descriptionText = paneText;
    }

    // Strip match-overview / apply chrome if it leaked into the start of the text
    descriptionText = descriptionText
      .replace(/^[\s\S]{0,400}?Full job description\s*/i, '')
      .replace(/^Match overview[\s\S]{0,800}?(?=We\s|About\s|What\s|Responsibilities\s|Role\s)/i, '')
      .trim();

    if (descriptionText.length < 40 && title) {
      descriptionText = [title, companyName, locationText].filter(Boolean).join('\n');
    }

    return { title, companyName, locationText, descriptionText };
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

    const title = (fields.title || '').trim();
    const companyName = (fields.companyName || '').trim();
    const locationText = (fields.locationText || '').trim();
    const descriptionText = (fields.descriptionText || '').slice(0, 50000).trim();

    if (!title && descriptionText.length < 40) {
      return {
        ok: false,
        error:
          'Could not read enough visible job text. Open the full job detail, click Show more, then Refresh extraction.',
      };
    }

    if (!descriptionText || descriptionText.length < 20) {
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
        title: (title || 'Untitled role').slice(0, 300),
        companyName: companyName.slice(0, 200) || undefined,
        locationText: locationText.slice(0, 200) || undefined,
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
