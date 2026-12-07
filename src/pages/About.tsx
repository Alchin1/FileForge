import { Link } from 'react-router-dom';
import { ContentPage } from '../components/ContentPage';
import { AUTHOR, REPO_URL } from '../lib/constants';

export default function About() {
  return (
    <ContentPage
      eyebrow="About"
      title="File tools that respect your privacy"
      intro="FileForge is a free, open-source toolkit for everyday image and PDF tasks. Everything runs locally in your web browser."
    >
      <h2>Why it exists</h2>
      <p>
        Converting a photo or merging two PDFs shouldn’t require handing your documents to a stranger’s server. Yet most
        online converters do exactly that: they upload your files, process them remotely and keep them for an unknown
        amount of time. FileForge takes a different approach — modern browsers are powerful enough to do this work
        themselves.
      </p>

      <h2>How it works</h2>
      <ul>
        <li>
          <strong>Images</strong> are decoded and re-encoded with the browser’s built-in Canvas API, which supports JPG,
          PNG and WebP, quality control, resizing and cropping.
        </li>
        <li>
          <strong>PDFs</strong> are read and written with{' '}
          <a href="https://pdf-lib.js.org" target="_blank" rel="noreferrer">
            pdf-lib
          </a>
          , a JavaScript library that runs entirely in the page.
        </li>
        <li>
          <strong>ZIP archives</strong> for batch downloads are built in memory with{' '}
          <a href="https://stuk.github.io/jszip/" target="_blank" rel="noreferrer">
            JSZip
          </a>
          .
        </li>
        <li>FileForge has no backend, no database and no accounts. The website is a set of static files.</li>
      </ul>

      <h2>What you can do</h2>
      <ul>
        <li>Convert images between JPG, PNG and WebP.</li>
        <li>Compress images with an adjustable quality slider and see the savings instantly.</li>
        <li>Resize images by pixels or percentage, and crop them with aspect-ratio presets.</li>
        <li>Merge, split and reorder PDF pages, and convert images to PDF.</li>
        <li>Process many files at once and download them as a single ZIP.</li>
      </ul>

      <h2>Open source</h2>
      <p>
        FileForge is released under the MIT license. You can read every line of code, report issues or suggest
        improvements on{' '}
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          GitHub
        </a>
        . Created by {AUTHOR}.
      </p>
      <p>
        Have a question? Check the <Link to="/faq">FAQ</Link> or read the <Link to="/privacy">privacy policy</Link>.
      </p>
    </ContentPage>
  );
}
