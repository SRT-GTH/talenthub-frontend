import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { debug } from '../../../../utils/debug.js';
import FitToWidth from './FitToWidth.jsx';
import PrintOutcomes from './PrintOutcomes.jsx';
import PrintOverview from './PrintOverview.jsx';
import ReportDocument from './report/ReportDocument.jsx';
import { loadPrintData } from './livePrintData.js';
import './publicPrint.css';

const log = debug('PrintHost');

/*
 * PrintHost — mounts a print layout on <body> (Theme 8). kind: 'overview' (Figma 8.2.1h, A4 portrait) · 'outcomes' (8.5.1e, A4 portrait)
 * · 'report' (the 8-page A4 landscape report kit).
 *   mode "screen" : the ?print=1 preview — a full-screen white sheet over the page (scrolls inside itself, scaled down on narrow screens)
 *   mode "print"  : rendered but hidden; once mounted it waits for fonts + images, calls window.print() and reports onDone() after the dialog
 *                   closes (afterprint). Rules live in publicPrint.css (@page A4, margin 0, everything else on <body> hidden while printing).
 * Props: kind, mode ('screen' | 'print'), onDone(), sample (draw the Figma sample figures; otherwise the live ones), printData (live figures
 *        already loaded by the download dialog; loaded here when missing), filters (of the current view), note (cover note).
 */

const PORTRAIT = { width: 794, height: 1123 };

const waitForImages = () =>
  Promise.all(
    [...document.querySelectorAll('[data-print-host] img')].map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => img.addEventListener('load', resolve, { once: true }))
    )
  );

const PrintHost = ({ kind, mode, onDone, sample = false, printData, filters, note }) => {
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(false);
  const data = printData ?? loaded;
  const ready = sample || Boolean(data);

  useEffect(() => {
    if (sample || printData) return undefined;
    let live = true;
    loadPrintData(kind, filters)
      .then((next) => live && setLoaded(next))
      .catch((error) => {
        log.error('figures failed', error?.response?.status || error?.message);
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
    // The figures are read once, when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Screen preview: Esc leaves it (the ?print=1 key is removed by the owner of onDone).
  useEffect(() => {
    if (mode !== 'screen') return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onDone?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mode, onDone]);

  useEffect(() => {
    if (mode !== 'print' || !ready) return undefined;
    let cancelled = false;
    const finish = () => {
      log('afterprint');
      onDone?.();
    };
    window.addEventListener('afterprint', finish, { once: true });
    Promise.all([document.fonts?.ready, waitForImages()]).then(() => {
      if (cancelled) return;
      log('window.print', kind);
      window.print();
    });
    return () => {
      cancelled = true;
      window.removeEventListener('afterprint', finish);
    };
  }, [kind, mode, onDone, ready]);

  const layout = !ready ? (
    <p role="status" className="m-0 p-[40px] text-center font-sans text-[15px] text-[#1c2a21]">
      {failed
        ? 'We could not load the figures for this page. Press Esc and try again.'
        : 'Getting the latest figures…'}
    </p>
  ) : kind === 'report' ? (
    <ReportDocument />
  ) : (
    <FitToWidth {...PORTRAIT}>
      {kind === 'outcomes' ? (
        <PrintOutcomes data={data ?? undefined} note={note} />
      ) : (
        <PrintOverview data={data ?? undefined} note={note} />
      )}
    </FitToWidth>
  );

  return createPortal(
    <div
      data-print-host={mode}
      className={
        mode === 'screen' ? 'fixed inset-0 z-[80] overflow-auto bg-[#ecece7] font-sans' : undefined
      }
    >
      {layout}
    </div>,
    document.body
  );
};

export default PrintHost;
