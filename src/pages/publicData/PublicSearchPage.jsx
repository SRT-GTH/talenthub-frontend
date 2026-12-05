import { Link } from 'react-router-dom';
import Breadcrumb from '../../components/sections/publicData/directory/Breadcrumb.jsx';
import OpportunityList from '../../components/sections/publicData/directory/OpportunityList.jsx';
import PartnerCard from '../../components/sections/publicData/directory/PartnerCard.jsx';
import PublicDataFrame from '../../components/sections/publicData/PublicDataFrame.jsx';
import { searchPublicData } from '../../components/sections/publicData/publicDataSearch.js';
import { usePublicDataState } from '../../components/sections/publicData/publicDataState.js';
import PublicDataModals from '../../components/sections/publicData/share/PublicDataModals.jsx';
import { debug } from '../../utils/debug.js';

const log = debug('PublicSearchPage');

/*
 * PublicSearchPage — /data/search?q= : the results of "Search regions, partners, opportunities". Not drawn in Figma; built from the directory
 * pieces: regions as links, partners as the directory cards, opportunities as the directory table. A count line says what was found; with nothing
 * found a "No results" card suggests fewer words and links to the directories and regions. The top-bar search keeps writing ?q= as you type.
 */
const H2 = 'm-0 font-sans text-[20px] leading-[24px] font-semibold text-[#1c2a21]';

const PublicSearchPage = () => {
  const data = usePublicDataState();
  const q = data.q.trim();
  const { regions, partners, opportunities } = searchPublicData(q);
  const total = regions.length + partners.length + opportunities.length;
  log('render', {
    length: q.length,
    regions: regions.length,
    partners: partners.length,
    opportunities: opportunities.length,
  });

  return (
    <PublicDataFrame data={data} title="Search" active="directory">
      <div className="flex flex-col gap-[24px] px-[clamp(16px,2.8vw,40px)] pt-[24px] pb-[48px] font-sans">
        <Breadcrumb items={[{ label: 'gth.com', to: '/data' }, { label: 'Search' }]} />
        <header className="flex flex-col gap-[6px]">
          <h1 className="m-0 text-[26px] leading-[31px] font-semibold text-[#1c2a21] md:text-[34px] md:leading-[41px]">
            {q ? `Results for “${q}”` : 'Search'}
          </h1>
          <p role="status" className="m-0 text-[15px] leading-[22px] text-[#595959]">
            {!q
              ? 'Type a region, partner or opportunity in the search box.'
              : total
                ? `${total} ${total === 1 ? 'result' : 'results'} in regions, partners and opportunities.`
                : 'Nothing matched.'}
          </p>
        </header>

        {q && !total ? (
          <div className="flex max-w-[640px] flex-col gap-[12px] rounded-[24px] border border-solid border-[#e7e7e7] bg-white p-[24px]">
            <h2 className={H2}>No results</h2>
            <p className="m-0 text-[15px] leading-[22px] text-[#595959]">
              Try fewer or different words, or a region name such as Ashanti. You can also browse
              everything.
            </p>
            <div className="flex flex-wrap gap-x-[20px] gap-y-[8px] text-[15px] font-semibold">
              <Link to="/data/partners" className="min-h-[24px] text-[#387440]">
                Partner directory
              </Link>
              <Link to="/data/opportunities" className="min-h-[24px] text-[#387440]">
                Opportunity directory
              </Link>
              <Link to="/data/regions" className="min-h-[24px] text-[#387440]">
                Browse regions
              </Link>
            </div>
          </div>
        ) : null}

        {regions.length ? (
          <section aria-labelledby="search-regions" className="flex flex-col gap-[12px]">
            <h2 id="search-regions" className={H2}>
              Regions
            </h2>
            <ul className="m-0 flex list-none flex-wrap gap-[12px] p-0">
              {regions.map((r) => (
                <li key={r.id}>
                  <Link
                    to={`/data/regions/${r.id}`}
                    className="inline-flex min-h-[44px] items-center rounded-[12px] border border-solid border-[#e7e7e7] bg-white px-[16px] text-[15px] font-semibold text-[#387440] no-underline hover:border-[#387440]"
                  >
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {partners.length ? (
          <section aria-labelledby="search-partners" className="flex flex-col gap-[12px]">
            <h2 id="search-partners" className={H2}>
              Partners ({partners.length})
            </h2>
            <ul className="m-0 grid list-none grid-cols-1 gap-[16px] p-0 md:grid-cols-2 xl:grid-cols-3">
              {partners.map((p) => (
                <PartnerCard key={p.id} partner={p} />
              ))}
            </ul>
          </section>
        ) : null}

        {opportunities.length ? (
          <section aria-labelledby="search-opps" className="flex flex-col gap-[12px]">
            <h2 id="search-opps" className={H2}>
              Opportunities ({opportunities.length})
            </h2>
            <OpportunityList items={opportunities} />
          </section>
        ) : null}
      </div>
      <PublicDataModals
        data={data}
        scope={{ title: 'Search', reportKind: 'overview', sharePath: 'search' }}
      />
    </PublicDataFrame>
  );
};

export default PublicSearchPage;
