import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import spotEscrow from '../../../assets/talent-wallet/spot-escrow.svg';
import spotSalaryCoins from '../../../assets/talent-wallet/spot-salary-coins.svg';
import InlineState from '../../ui/InlineState.jsx';
import { FOCUS_RING } from '../talentSettings/helpUi.jsx';
import { COMING_IN } from './walletData.js';
import { ESCROW, SALARY } from './walletCreditData.js';
import { GreenLink, HeroCard, HeroHead, SideCard, SectionHead } from './WalletPanels.jsx';
import { CAPS_LABEL, HERO_CARD, PLAIN_CARD, TxRow, WalletButton } from './walletUi.jsx';

const PAYOUT_FILTERS = ['All', 'Coming in', 'Paid'];

const log = debug('WalletPayouts');

const COLUMNS = 'grid gap-[24px] lg:grid-cols-[minmax(0,1fr)_clamp(260px,19.7vw,340px)]';

const STEP_STYLE = {
  done: 'bg-[#e8f2ed]',
  now: 'bg-[#fff4d6]',
  todo: 'bg-[#f1f1ee]',
};

/*
 * W-26 "Payout · Gig in escrow" (Playful 8825:2137 / Focused 8826:2162; Main Content Canvas 8825:2145), URL `?view=escrow`; the Transactions tab is selected.
 * Props: wallet (useTalentWalletState()).
 */
export const WalletEscrow = () => {
  const e = ESCROW;
  log('render escrow');
  return (
    <div className={COLUMNS}>
      <div className="flex min-w-0 flex-col gap-[18px]">
        <HeroCard gap={[12, 20]} aria-label={e.title}>
          <HeroHead
            art={spotEscrow}
            wide
            headGap={20}
            chip={{ tone: 'warn', text: e.chip }}
            title={e.title}
            titleClass="text-[30px] max-lg:text-[24px] tracking-[-0.02em]"
            text={e.text}
          />
          <ol className="m-0 grid list-none gap-[10px] p-0 sm:grid-cols-2 lg:grid-cols-4">
            {e.steps.map((s) => (
              <li
                key={s.id}
                className={classNames(
                  'flex flex-col gap-[4px] rounded-[14px] p-[12px]',
                  STEP_STYLE[s.state]
                )}
                aria-current={s.state === 'now' ? 'step' : undefined}
              >
                <span className="font-sans text-[14px] font-semibold leading-[1.2] text-[#1c2a21]">
                  {s.label}
                </span>
                <span className="font-sans text-[12px] leading-[1.2] text-[#575755]">{s.note}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-[12px]">
            <WalletButton
              tone="primary"
              unavailable="Messaging an employer from here isn’t available yet"
            >
              {e.message}
            </WalletButton>
            <WalletButton unavailable="Raising a dispute isn’t available yet">
              {e.dispute}
            </WalletButton>
          </div>
        </HeroCard>
        <SectionHead title={e.other} />
        <section aria-label={e.other} className={classNames(PLAIN_CARD, 'flex flex-col p-[19px]')}>
          {e.rows.map((r) => (
            <TxRow key={r.id} tx={r} />
          ))}
        </section>
      </div>
      <div className="flex min-w-0 flex-col gap-[16px]">
        <section
          aria-label={e.guarantee.label}
          className={classNames(
            'flex flex-col gap-[16px] rounded-[24px] bg-[#387440] p-[22px] text-white',
            HERO_CARD
          )}
        >
          <p className={classNames(CAPS_LABEL, 'm-0')}>{e.guarantee.label}</p>
          <p className="m-0 font-sans text-[14px] font-medium leading-[1.2]">{e.guarantee.text}</p>
        </section>
      </div>
    </div>
  );
};

/*
 * W-27 "Get paid to your wallet (employer details)" (Playful 8825:2934 / Focused 8826:2949; Main Content Canvas 8825:2942), URL `?view=salary`.
 * Mock only (nothing is copied, downloaded or shared).
 */
export const WalletSalary = () => {
  const s = SALARY;
  log('render salary');
  return (
    <div className={COLUMNS}>
      <HeroCard gap={14} aria-label={s.title} className="min-w-0 self-start">
        <HeroHead
          art={spotSalaryCoins}
          wide
          headGap={14}
          title={s.title}
          titleClass="text-[30px] max-lg:text-[24px] tracking-[-0.02em]"
          text={s.text}
        />
        <dl className="m-0 flex flex-col gap-[20px] rounded-[16px] bg-[#f4f7f2] p-[18px] font-sans text-[14px] leading-[1.2]">
          {s.rows.map(([a, b]) => (
            <div key={a} className="flex flex-wrap justify-between gap-x-[12px] gap-y-[2px]">
              <dt className="text-[#575755]">{a}</dt>
              <dd className="m-0 text-right font-semibold text-[#2d5d33]">{b}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-[12px]">
          <WalletButton tone="primary" unavailable="Copying these details isn’t available yet">
            {s.copy}
          </WalletButton>
          <WalletButton unavailable="The employer letter isn’t available yet">
            {s.letter}
          </WalletButton>
          <WalletButton unavailable="Sharing by WhatsApp isn’t available yet">
            {s.share}
          </WalletButton>
        </div>
      </HeroCard>
      <div className="flex min-w-0 flex-col gap-[16px]">
        <SideCard title={s.paying.title} gap={20} aria-label={s.paying.title}>
          {s.paying.rows.map((r) => (
            <div key={r.id} className="flex flex-col gap-[2px]">
              <span className="font-sans text-[14px] font-semibold leading-[1.2] text-[#1c2a21]">
                {r.name}
              </span>
              <span className="font-sans text-[12px] leading-[1.2] text-[#575755]">{r.note}</span>
            </div>
          ))}
        </SideCard>
        <section
          aria-label={s.split.label}
          className={classNames(
            'flex flex-col gap-[16px] rounded-[24px] bg-[#387440] p-[22px] text-white',
            HERO_CARD
          )}
        >
          <p className={classNames(CAPS_LABEL, 'm-0')}>{s.split.label}</p>
          <p className="m-0 font-sans text-[14px] font-medium leading-[1.2]">{s.split.text}</p>
          <GreenLink className="!text-white" unavailable="Payday split isn’t available yet">
            {s.split.action}
          </GreenLink>
        </section>
      </div>
    </div>
  );
};

// Every payout the wallet knows: what is coming in (Home) and what already reached the wallet (Other payouts on the escrow screen).
const payoutRows = () => [
  ...COMING_IN.items.map((p) => ({
    id: p.id,
    kind: 'in',
    title: p.title,
    meta: p.note,
    amount: p.amount,
    money: 'out',
    status: p.status,
    tone: p.tone,
    group: 'Coming in',
    // The gig held in escrow has its own page.
    opens: p.id === 'gig-hubtel' ? 'escrow' : null,
  })),
  ...ESCROW.rows
    .filter((r) => r.status === 'Paid')
    .map((r) => ({ ...r, group: 'Paid', opens: null })),
];

/*
 * Payouts list, URL `?view=payouts` (Home "See payouts →"). Built from the Transactions list pattern: filter chips, then rows (TxRow).
 * The gig in escrow opens its own page (`?view=escrow`). Demo data (GET /wallet/payouts is not wired).
 * Props: wallet (useTalentWalletState()).
 */
export const WalletPayoutsList = ({ wallet }) => {
  const filter = PAYOUT_FILTERS.includes(wallet.filter) ? wallet.filter : 'All';
  const all = payoutRows();
  const rows = all.filter((r) => filter === 'All' || r.group === filter);
  log('render payouts', { filter, rows: rows.length });
  return (
    <div className="flex min-w-0 flex-col gap-[18px]">
      <div className="flex flex-wrap items-center gap-x-[16px] gap-y-[8px]">
        <GreenLink
          onClick={() => {
            log('back to overview');
            wallet.update({ view: null, filter: null });
          }}
        >
          ← Back to overview
        </GreenLink>
        <div role="group" aria-label="Filter payouts" className="flex flex-wrap gap-[8px]">
          {PAYOUT_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filter}
              onClick={() => {
                log('payout filter ->', f);
                wallet.update({ filter: f === 'All' ? null : f });
              }}
              className={classNames(
                'inline-flex min-h-[24px] cursor-pointer items-center rounded-full border-0 px-[10px] py-[4px] font-sans text-[12px] font-semibold leading-[1.2]',
                FOCUS_RING,
                f === filter ? 'bg-[#1c2a21] text-white' : 'bg-[#f1f1ee] text-[#575755]'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <SectionHead title="Payouts" />
      {rows.length ? (
        <section aria-label="Payouts" className={classNames(PLAIN_CARD, 'flex flex-col p-[19px]')}>
          {rows.map((r) => (
            <TxRow
              key={r.id}
              tx={r}
              onOpen={
                r.opens
                  ? () => {
                      log('open payout', r.id);
                      wallet.update({ view: r.opens, filter: null });
                    }
                  : undefined
              }
            />
          ))}
        </section>
      ) : (
        <InlineState title="No payouts here yet">
          When a gig or a stipend is on its way to your wallet, it shows up in this list.
        </InlineState>
      )}
    </div>
  );
};
