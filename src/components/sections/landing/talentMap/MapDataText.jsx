import {
  DEMAND,
  EVENT_TYPES,
  FLOWS,
  HEAT,
  RANGES,
  REGION_RANKS,
  cityTitle,
  formatNumber,
  regionValues,
} from './talentMapData.js';

const Table = ({ caption, head, rows }) => (
  <table>
    <caption>{caption}</caption>
    <thead>
      <tr>
        {head.map((h) => (
          <th key={h} scope="col">
            {h}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(([first, ...rest]) => (
        <tr key={first}>
          <th scope="row">{first}</th>
          {rest.map((cell, i) => (
            <td key={head[i + 1]}>{cell}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const byValue = (entries) => [...entries].sort((a, b) => b[1] - a[1]);

/* Screen reader version of everything the canvas draws. */
const MapDataText = ({ range }) => (
  <div id="talent-map-data" className="sr-only">
    <h2>The talent map as text</h2>
    <p>All figures are sample data at town or region level. No person is shown.</p>
    <Table
      caption={`Activity, ${RANGES[range].since}`}
      head={['Activity', 'Count']}
      rows={EVENT_TYPES.map((t) => [t.label, formatNumber(RANGES[range].totals[t.id])])}
    />
    <Table
      caption="Open roles by city"
      head={['City', 'Open roles']}
      rows={byValue(Object.entries(DEMAND)).map(([c, v]) => [cityTitle(c), formatNumber(v)])}
    />
    <Table
      caption="Ghanaian talents matched this month, by destination"
      head={['City', 'Talents']}
      rows={FLOWS.map(([c, v]) => [cityTitle(c), v])}
    />
    <Table
      caption="Verified skills by Ghanaian town"
      head={['Town', 'Verified skills']}
      rows={byValue(Object.entries(HEAT))}
    />
    <Table
      caption={`Activity by region, ${RANGES[range].since}`}
      head={['Region', ...EVENT_TYPES.map((t) => t.label)]}
      rows={REGION_RANKS.map((r) => [r, ...regionValues(r, range).map(formatNumber)])}
    />
  </div>
);

export default MapDataText;
