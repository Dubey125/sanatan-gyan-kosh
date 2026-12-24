// src/utils/feedback.js
export function buildCorrectionPayload({ code, title, url }) {
  const safeUrl =
    url || (typeof window !== 'undefined' ? window.location.href : '');
  const issueTitle = `[सुधार सुझाव] अध्याय ${code}: ${title}`;
  const issueBody = [
    `अध्याय कोड: ${code}`,
    `शीर्षक: ${title}`,
    `पृष्ठ लिंक: ${safeUrl}`,
    '',
    'सुधार / टिप्पणी का विवरण:',
    '- ',
    '',
    'संदर्भ / स्रोत (वैकल्पिक):',
    '- ',
  ].join('\n');

  const githubRepo = String(import.meta.env.VITE_GITHUB_REPO || '').trim();
  const contactEmail = String(import.meta.env.VITE_CONTACT_EMAIL || '').trim();

  if (githubRepo && /^[^/\s]+\/[^/\s]+$/.test(githubRepo)) {
    return {
      mode: 'github',
      href: `https://github.com/${githubRepo}/issues/new?title=${encodeURIComponent(
        issueTitle
      )}&body=${encodeURIComponent(issueBody)}`,
      copyText: `${issueTitle}\n\n${issueBody}`,
    };
  }

  if (contactEmail) {
    return {
      mode: 'email',
      href: `mailto:${contactEmail}?subject=${encodeURIComponent(
        issueTitle
      )}&body=${encodeURIComponent(issueBody)}`,
      copyText: `${issueTitle}\n\n${issueBody}`,
    };
  }

  return {
    mode: 'copy',
    href: null,
    copyText: `${issueTitle}\n\n${issueBody}`,
  };
}