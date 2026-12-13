/*
 * articleData — the help articles of the parent "Help and guides" (Figma file SCXc457vwiq6o7d9g4jVbh, canvas "Parent · 10 Help and safety" 10057:67418).
 * One article is drawn: PH-02 "Opting out and privacy" 10053:3343 (crumb "Help and guides › Your controls"). The other five (flagging, certificates, evaluating, wallets, turns-18) are written
 * content in the same layout (2026-11-30, ⚠️ ASSUMPTION: no frame draws them): the wording follows what the parent screens do (the flag, certificate, evaluation and wallet dialogs and the turning-18
 * notice), not new promises. Where a feature is not switched on for signed-in parents yet (ward wallets, evaluations), the article says so in its last section.
 * Article shape: { title, crumb, sections: [{ heading, body, tight? }], related: [{ label, to }] }. The key is the topic id of helpData.js (`/parent/help/:topicId`).
 * `related` links open another article or the screen where the job is done.
 */
export const ARTICLES = {
  'opting-out': {
    title: 'Opting out and privacy',
    crumb: 'Your controls',
    sections: [
      {
        heading: 'What opt-out does',
        body: 'Your ward can’t sign in, and recruiters and clubs can’t see them. They get a message saying their access is paused by you.',
      },
      {
        heading: 'What’s kept',
        body: 'Their profile, badges, Cycles, wallet balance and certificates are kept safely, exactly as they were.',
      },
      {
        heading: 'How to restore access',
        body: 'Go to My wards, open your ward and choose Restore access. They’re told straight away and can carry on.',
      },
      {
        heading: 'What you can’t do',
        body: 'Parents can’t edit a ward’s profile or read their private chats. If something looks wrong, flag it and they fix it.',
        tight: true,
      },
    ],
    related: [
      { label: 'Flagging your ward’s profile →', to: '/parent/help/flagging' },
      { label: 'When your ward turns 18 →', to: '/parent/help/turns-18' },
      { label: 'Report a safety concern →', to: '/parent/help?modal=report' },
    ],
  },

  flagging: {
    title: 'Flagging your ward’s profile',
    crumb: 'Your controls',
    sections: [
      {
        heading: 'You flag, they fix',
        body: 'You can’t edit your ward’s profile, and that is on purpose: it is their profile. If a detail looks wrong, flag it. Open your ward from My wards, choose the Profile tab and press Flag next to the detail.',
      },
      {
        heading: 'What you send',
        body: 'Say how important it is (Just so you know, Needs correcting or Critical) and write what is wrong, at least 10 characters. Your ward sees your note and can fix it. If you flag by mistake, press Undo in the message that appears right after you send.',
      },
      {
        heading: 'What happens next',
        body: 'The detail is hidden from recruiters until you approve the fix. Follow it on the Flags tab: Pending while your ward has not fixed it, Corrected when they have, then Approved. When they fix it you see Before and Now side by side. Approve the fix, or flag it again with a new note.',
      },
      {
        heading: 'Personality results',
        body: 'Scores can’t be changed. A flag on a result asks your ward to check it and our team to look, and the result is hidden from recruiters while it is flagged. Your ward can retake the personality profile after 90 days, and the new result replaces the old one.',
        tight: true,
      },
    ],
    related: [
      { label: 'Opting out and privacy →', to: '/parent/help/opting-out' },
      { label: 'Approving certificates →', to: '/parent/help/certificates' },
      { label: 'Go to My wards →', to: '/parent/wards' },
    ],
  },

  certificates: {
    title: 'Approving certificates',
    crumb: 'Things to review',
    sections: [
      {
        heading: 'Why certificates wait for you',
        body: 'When your ward is under 18 and adds a certificate, it stays hidden from recruiters until you have looked at it. You will see it under To review, in the Certificates tab, and we message you on WhatsApp when one is waiting.',
      },
      {
        heading: 'What to check',
        body: 'That the file is readable, that it has your ward’s name on it, and that it comes from a real course. These are the reasons you can pick when you decline: the file is blurry, it is not their name, or it is not from a real course.',
      },
      {
        heading: 'Approve or decline',
        body: 'If you approve, the certificate shows on your ward’s profile with a self-reported label, because GTH has not verified it. If you decline, write a note of at least 10 characters. Your ward sees why, so they can fix it and add it again.',
      },
      {
        heading: 'Opening the file',
        body: 'Open full file shows the certificate your ward added. If the file isn’t available yet, the window says so, and you can still approve or decline from the details. Approving shows a message with Undo for a few seconds.',
        tight: true,
      },
    ],
    related: [
      { label: 'Flagging your ward’s profile →', to: '/parent/help/flagging' },
      { label: 'Evaluating your child →', to: '/parent/help/evaluating' },
      { label: 'Open To review →', to: '/parent/review?tab=certificates' },
    ],
  },

  evaluating: {
    title: 'Evaluating your child',
    crumb: 'Your ward’s profile',
    sections: [
      {
        heading: 'What an evaluation is',
        body: 'A parent’s view you can add to your ward’s profile. It is for wards under 18 who are linked to you. Pick one of four kinds: General evaluation (20 questions, about 10 minutes), Academic strengths (15), Character and social skills (15) or Career interests (12).',
      },
      {
        heading: 'Writing it',
        body: 'Each question has four answers and an optional note of up to 200 characters. Your answers save automatically, so you can stop and carry on later. You can have one evaluation going per ward: finish or discard it to start another. Notes with words we don’t allow are blocked until you change them.',
      },
      {
        heading: 'What your ward sees',
        body: 'Your ward reviews it before it shows. Items they accept appear on their profile as Parent evaluation. If they flag an item, our team reviews it, and we don’t share their reasons, to protect their privacy. You hear the outcome. If they don’t review within 7 days, everything is published as you wrote it, and they can still flag an item later.',
      },
      {
        heading: 'Good to know',
        body: 'Evaluations are not available online for every account yet. If the Evaluate page says so, nothing was lost and nothing was sent to your ward. When your ward turns 18 you can no longer evaluate them, though they can still invite you to, like any trusted person.',
        tight: true,
      },
    ],
    related: [
      { label: 'Flagging your ward’s profile →', to: '/parent/help/flagging' },
      { label: 'When your ward turns 18 →', to: '/parent/help/turns-18' },
      { label: 'Go to Evaluate →', to: '/parent/evaluate' },
    ],
  },

  wallets: {
    title: 'Starter wallets and limits',
    crumb: 'Money',
    sections: [
      {
        heading: 'What a Starter wallet is',
        body: 'Wards under 18 can have a Starter wallet. It holds the money you top up and the Cycles your ward earns from learning, and it pays for things like courses. Cycles are worth about GHS 1 for every 10. If your ward has Cycles but no wallet yet, the wallet opens when they ask and you are told.',
      },
      {
        heading: 'Approving payments',
        body: 'You set an amount. Payments above it wait for your OK, and we tell you by WhatsApp and in the app. Approve it and your ward is told straight away. Decline it and nothing is charged, and you can add a note. If you don’t answer within 48 hours, the request expires, nothing is charged and your ward can ask again.',
      },
      {
        heading: 'Limits and top-ups',
        body: 'Change limits sets the amount you want to be asked above and a monthly limit that resets on the 1st. To top up, enter an amount and approve the request on your phone with your MoMo PIN. If it doesn’t go through, no money leaves your account.',
      },
      {
        heading: 'Good to know',
        body: 'Withdrawals to mobile money unlock at 18, and GTH sets that rule, not you. Ward wallets are not switched on for every account yet. If the Ward wallets page says so, nothing has been charged or paid.',
        tight: true,
      },
    ],
    related: [
      { label: 'When your ward turns 18 →', to: '/parent/help/turns-18' },
      { label: 'Approving certificates →', to: '/parent/help/certificates' },
      { label: 'Open Ward wallets →', to: '/parent/wallets' },
    ],
  },

  'turns-18': {
    title: 'When your ward turns 18',
    crumb: 'Your ward’s account',
    sections: [
      {
        heading: 'What happens',
        body: 'We tell you about 30 days before your ward’s 18th birthday. On the day their account becomes a full talent account. They manage their own profile, wallet and settings.',
      },
      {
        heading: 'What ends for you',
        body: 'Opt-out and flags end, because the profile is now theirs to run. The evaluations you wrote stay on their profile.',
      },
      {
        heading: 'Staying in touch',
        body: 'Your ward can keep you as a trusted contact, so you still get milestone news. Ask them to add you before the birthday if you would like to.',
      },
      {
        heading: 'Their wallet',
        body: 'Their Starter wallet upgrades after a quick ID check. Withdrawals to mobile money unlock at 18.',
        tight: true,
      },
    ],
    related: [
      { label: 'Starter wallets and limits →', to: '/parent/help/wallets' },
      { label: 'Evaluating your child →', to: '/parent/help/evaluating' },
      { label: 'Go to My wards →', to: '/parent/wards' },
    ],
  },
};

export const ARTICLE_FEEDBACK = { prompt: 'Was this helpful?', yes: 'Yes', no: 'Not really' };
