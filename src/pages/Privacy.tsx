import { ContentPage } from '../components/ContentPage';
import { REPO_URL } from '../lib/constants';

export default function Privacy() {
  return (
    <ContentPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="The short version: your files never leave your device, and we don’t collect personal data."
    >
      <p>
        <em>Last updated: December 2026</em>
      </p>

      <h2>Your files</h2>
      <p>
        All processing in FileForge happens locally in your web browser. Images and PDFs you select are read into your
        device’s memory, processed there, and offered back to you as downloads. They are never uploaded to any server,
        stored in a database or shared with third parties. When you close or reload the page, the data is released from
        memory.
      </p>

      <h2>Information we collect</h2>
      <p>FileForge does not have user accounts, sign-up forms, analytics scripts, advertising or tracking cookies.</p>
      <ul>
        <li>
          <strong>Local preferences.</strong> Your light/dark theme choice is saved in your browser’s local storage so it
          is remembered next time. It never leaves your device and you can clear it at any time.
        </li>
        <li>
          <strong>Hosting logs.</strong> The website is served as static files by our hosting provider (Vercel), which —
          like any web server — may process standard technical data such as IP address and browser type to deliver the
          site and protect it from abuse. These logs never contain your files.
        </li>
      </ul>

      <h2>Third-party services</h2>
      <p>
        FileForge does not load fonts, scripts or other resources from third-party services while you use the tools.
        External links (for example to GitHub) are only followed when you click them.
      </p>

      <h2>Children’s privacy</h2>
      <p>Because FileForge collects no personal information, it is safe to use for people of any age.</p>

      <h2>Changes to this policy</h2>
      <p>
        If this policy changes, the updated version will be published on this page with a new date. The full history is
        available in the{' '}
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          public source repository
        </a>
        .
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy can be raised by opening an issue on the{' '}
        <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">
          FileForge GitHub repository
        </a>
        .
      </p>
    </ContentPage>
  );
}
