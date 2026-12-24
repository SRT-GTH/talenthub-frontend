import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  PHOTO_TYPES,
  photoFileProblem,
  uploadProfileBanner,
  uploadProfilePhoto,
} from '../../../services/talentProfile.api.js';
import { saveProfileFields } from '../../../services/profileStages.api.js';
import { uploadErrorMessage } from '../../../services/media.api.js';
import { classNames } from '../../../utils/classNames.js';
import { debug } from '../../../utils/debug.js';
import Button from '../../ui/Button.jsx';
import {
  ProfileCameraIcon,
  ProfileDoodleSparkleLargeIcon,
  ProfileDoodleSparkleMediumIcon,
  ProfileDoodleSparkleSmallIcon,
  ProfileDoodleSquiggleIcon,
  ProfileGhanaFlagIcon,
  ProfileLockGlyph,
  ProfilePitchPlayIcon,
  ProfileVerifiedCheckIcon,
  TalentSidebarProfileAvatarIllustration,
} from '../../shared/assets.jsx';
import ringDoodle from '../../../assets/talent-profile/tabs/profile-cover-doodle-ring.webp';
import { PROFILE_HERO } from './talentProfileTabsData.js';
import { PREVIEW_HERO } from './talentProfilePreviewData.js';
import { ProfileChip, StreakMark, Tag } from './ProfileTabsUi.jsx';
import { SHELF } from './profileTabsStyles.js';
import { DISPLAY } from '../talentHome/TabsParts.jsx';
import FallbackImage from '../../shared/FallbackImage.jsx';
import SavedAvatar from '../../ui/SavedAvatar.jsx';
import { copyText } from './ShareProfileFile.js';
import { PROFILE_URL } from './talentProfileShareData.js';

const log = debug('ProfileHeader');

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]';

/* Playful-only cover doodles (Figma cover/doodle/*). Positions are % of the cover so they scale. */
/* `stripes`: the flag-colour bars on the cover's right edge (Figma `doodle/stripes` — visible in the Playful
   PR-02 and PR-04 frames only, 70x150 = 7 bars of 10px). */
const COVER_STRIPES = ['#ffd86b', '#1c2a21', '#84cc16', '#c0392b', '#ffd86b', '#1c2a21', '#84cc16'];
export const CoverDoodles = ({ stripes = false }) => (
  <div
    aria-hidden="true"
    data-doodle=""
    className="pointer-events-none absolute inset-0 hidden playful:block"
  >
    <img
      src={ringDoodle}
      alt=""
      draggable="false"
      className="absolute top-[-40%] left-[73.7%] aspect-square h-[146.7%] max-w-none"
    />
    <ProfileDoodleSquiggleIcon className="absolute top-[26.7%] left-[31.6%] h-auto w-[9.03%]" />
    <ProfileDoodleSparkleLargeIcon className="absolute top-[60%] left-[48.2%] aspect-square h-[14.7%] w-auto" />
    <ProfileDoodleSparkleSmallIcon className="absolute top-[18.7%] left-[19.6%] aspect-square h-[9.3%] w-auto" />
    <ProfileDoodleSparkleMediumIcon className="absolute top-[69.3%] left-[90.3%] aspect-square h-[12%] w-auto" />
    {stripes ? (
      <div className="absolute top-0 right-0 flex h-full">
        {COVER_STRIPES.map((c, i) => (
          <span key={i} className="h-full w-[clamp(5px,0.58vw,10px)]" style={{ background: c }} />
        ))}
      </div>
    ) : null}
  </div>
);

/* "Watch my 60-sec pitch" chip on the cover. */
const PitchChip = ({ onClick }) => (
  <button
    type="button"
    data-ax="pitch"
    onClick={onClick}
    className={classNames(
      'absolute right-[12px] bottom-[10px] flex cursor-pointer items-center gap-[10px] rounded-full bg-white py-[8px] pr-[14px] pl-[8px] text-left @5xl:top-[24px] @5xl:right-[7.07%] @5xl:bottom-auto',
      'border border-[rgba(28,42,33,0.1)] shadow-[0_2px_8px_rgba(28,42,33,0.04),0_1px_2px_rgba(28,42,33,0.04)]',
      'playful:border-[1.5px] playful:border-[rgba(28,42,33,0.55)] playful:shadow-[0_10px_24px_rgba(28,42,33,0.06),4px_4px_0_rgba(28,42,33,0.45)]',
      FOCUS
    )}
  >
    <ProfilePitchPlayIcon className="size-[28px] shrink-0" />
    <span className="flex flex-col leading-[normal] whitespace-nowrap">
      <span className="text-[13px] font-semibold text-[#1c2a21]">{PROFILE_HERO.pitch.title}</span>
      <span className="text-[11px] max-lg:text-[12px] text-[#737373]">
        {PROFILE_HERO.pitch.meta}
      </span>
    </span>
  </button>
);

/*
 * ProfileAvatar — the hero avatar with the yellow "Change photo" button. Shared by the profile header and the empty
 * profile (P-10). `src` overrides the profile photo; `photo={false}` shows only the illustration (no stored photo).
 * `savedAvatar` (the signed-in owner's own profile): with no photo, their saved avatar shows instead of the illustration.
 */
const MENU_ITEM =
  'flex w-full cursor-pointer items-center rounded-[8px] px-[12px] py-[10px] text-left text-[14px] font-medium hover:bg-[#f3f6f3]';

/*
 * PhotoMenu (24 Dec): the owner's photo options once a photo exists: Change photo opens the file picker, Remove photo
 * asks first ("Recruiters will see your avatar instead"). Closes on Escape or a click outside the avatar.
 */
const PhotoMenu = ({ onChange, onRemove, onClose }) => {
  const [confirm, setConfirm] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
  }, [confirm]);
  useEffect(() => {
    const close = (e) => {
      if (
        e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.parentElement?.contains(e.target)
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      role={confirm ? 'dialog' : 'menu'}
      aria-label={confirm ? 'Remove your photo?' : 'Photo options'}
      data-ax="photo-menu"
      className="absolute top-[calc(100%+8px)] left-0 z-30 w-[240px] rounded-[12px] border border-[rgba(28,42,33,0.12)] bg-white p-[6px] shadow-[0_8px_24px_rgba(28,42,33,0.14)] playful:border-[1.5px] playful:border-[#1c2a21]"
    >
      {confirm ? (
        <div className="flex flex-col gap-[10px] p-[8px]">
          <p className="m-0 text-[14px] font-semibold text-[#1c2a21]">Remove your photo?</p>
          <p className="m-0 text-[13px] leading-[1.45] text-[#595959]">
            Recruiters will see your avatar instead. You can add a new photo any time.
          </p>
          <div className="flex justify-end gap-[8px]">
            <Button variant="tertiary" size="sm" onClick={onClose}>
              Keep it
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                onClose();
                onRemove();
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onChange();
            }}
            className={classNames(MENU_ITEM, 'text-[#1c2a21]', FOCUS)}
          >
            Change photo
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => setConfirm(true)}
            className={classNames(MENU_ITEM, 'text-[#c0392b]', FOCUS)}
          >
            Remove photo
          </button>
        </>
      )}
    </div>
  );
};

export const ProfileAvatar = ({
  editable = true,
  onPick,
  // With a photo and onRemove, the camera button opens PhotoMenu instead of the file picker.
  onRemove,
  hasPhoto = false,
  busy = false,
  busyLabel = 'Uploading photo',
  src,
  photo = true,
  savedAvatar = false,
}) => {
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  const withMenu = Boolean(onRemove && hasPhoto);
  const onCamera = () => {
    if (withMenu) {
      setMenu((m) => !m);
      return;
    }
    if (onPick) onPick();
    else log('change photo clicked (demo)');
  };
  return (
    <div
      className={classNames(
        'relative -mt-[calc(var(--av)/2)] shrink-0 rounded-full bg-white',
        'size-[var(--av)]',
        SHELF
      )}
    >
      <span className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full">
        <span className="relative block size-[89.4%] overflow-hidden rounded-full bg-[#387440] playful:bg-[linear-gradient(135deg,#387440_14.6%,#7aa870_85.3%)]">
          {/* Live profile photo (2026-10-18); the illustration stays for the demo / no photo / a photo that won't load. */}
          <FallbackImage
            src={src || (photo ? PROFILE_HERO.photo : null)}
            className="absolute inset-0 size-full object-cover"
            fallback={
              <SavedAvatar
                size="100%"
                enabled={savedAvatar}
                className="!absolute inset-0"
                fallback={
                  <TalentSidebarProfileAvatarIllustration className="absolute -top-[6.45%] -left-[5.65%] block h-auto w-[111.3%] max-w-none" />
                }
              />
            }
          />
        </span>
      </span>
      {editable ? (
        <button
          type="button"
          data-ax="photo"
          aria-label={busy ? busyLabel : withMenu ? 'Photo options' : 'Change photo'}
          aria-haspopup={withMenu ? 'menu' : undefined}
          aria-expanded={withMenu ? menu : undefined}
          aria-busy={busy || undefined}
          disabled={busy}
          onClick={onCamera}
          className={classNames(
            'absolute right-0 bottom-[2px] flex size-[34px] cursor-pointer items-center justify-center rounded-full border border-[rgba(28,42,33,0.12)] bg-[#ffd86b] playful:border-[1.5px] playful:border-[#1c2a21]',
            FOCUS
          )}
        >
          <ProfileCameraIcon className="size-[15px]" />
        </button>
      ) : null}
      {editable && withMenu && menu ? (
        <PhotoMenu onChange={() => onPick?.()} onRemove={onRemove} onClose={closeMenu} />
      ) : null}
    </div>
  );
};

/* PR-04: replaces the pitch chip once the pitch is hidden from recruiters (Figma `hidden tag` 7584:3741). */
const PitchHiddenTag = () => (
  <span
    className={classNames(
      'absolute right-[12px] bottom-[10px] flex items-center gap-[8px] rounded-full border-[1.5px] border-[#bfbfbf] bg-white py-[8px] px-[14px] leading-[normal] whitespace-nowrap text-[12px] font-semibold text-[#595959] @5xl:top-[24px] @5xl:right-[7.07%] @5xl:bottom-auto'
    )}
  >
    <ProfileLockGlyph className="size-[14px] shrink-0" />
    {PREVIEW_HERO.pitchHidden}
  </span>
);

// `to` makes the whole stat a link (the crew count), with its label in green.
const Stat = ({ value, label, streak, to }) => {
  const Wrap = to ? Link : 'div';
  return (
    <Wrap
      to={to}
      className={classNames(
        'flex flex-col items-end',
        to &&
          'rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#387440]'
      )}
    >
      <div className="flex items-center gap-[10px]">
        {streak ? <StreakMark className="size-[26px] shrink-0" /> : null}
        <span
          className={classNames(
            'text-[clamp(20px,1.33vw,23px)] leading-[1.25] font-semibold text-[#1c2a21]',
            streak ? 'font-heading' : DISPLAY
          )}
        >
          {value}
        </span>
      </div>
      <span
        className={classNames(
          'text-[11px] max-lg:text-[12px] leading-[normal] font-medium whitespace-nowrap',
          to ? 'text-[#387440]' : 'text-[#737373]'
        )}
      >
        {label}
      </span>
    </Wrap>
  );
};

/*
 * ProfileHeader — the hero shared by P-01..P-06 (Figma Focused 8110:368113 / Playful 7570:370):
 * cover (+ Playful doodles, "Open to work" sticker, pitch chip), avatar, identity, actions, stats.
 * Layout is container-query driven so it works from 320px up; at >= 1024px of content width it
 * matches the 1329px desktop frame.
 */
const ProfileHeader = ({ profile, mode = 'owner', live = false, onSaved }) => {
  const h = PROFILE_HERO;
  // Live: the camera button uploads a photo (talentProfile.api uploadProfilePhoto) and saves profile.profilePhoto.
  const fileRef = useRef(null);
  const [photo, setPhoto] = useState({ busy: false, error: '' });
  // Demo (signed out): the picked photo only previews in this tab (object URL), nothing is uploaded.
  const [demoPhoto, setDemoPhoto] = useState(null);
  useEffect(() => () => demoPhoto && URL.revokeObjectURL(demoPhoto), [demoPhoto]);
  const pickPhoto = () => {
    log('change photo ->', live ? 'upload' : 'demo preview');
    fileRef.current?.click();
  };
  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const problem = photoFileProblem(file);
    if (problem) {
      setPhoto({ busy: false, error: problem });
      return;
    }
    if (!live) {
      log('demo photo preview', { type: file.type, kb: Math.round(file.size / 1024) });
      setPhoto({ busy: false, error: '' });
      setDemoPhoto(URL.createObjectURL(file));
      return;
    }
    setPhoto({ busy: true, error: '' });
    try {
      const url = await uploadProfilePhoto(file);
      await saveProfileFields({ profilePhoto: url });
      log('photo saved');
      setPhoto({ busy: false, error: '' });
      onSaved?.();
    } catch (err) {
      log.error('photo upload failed:', err?.response?.status || err?.message);
      setPhoto({
        busy: false,
        // The server says why when it refuses a file ("This file doesn't look like an image...").
        error:
          err?.response?.status === 415
            ? uploadErrorMessage(
                err,
                'That file isn’t a real image. Choose a JPG, PNG, WebP or GIF photo.'
              )
            : 'Your photo wasn’t uploaded. Check your connection and try again.',
      });
    }
  };
  // Remove photo (24 Dec, from the camera menu): saving profilePhoto '' clears it everywhere. The backend syncs the
  // account copy (messages, circles, settings) and releases the old file. Demo: drops the preview only.
  const removePhoto = async () => {
    if (!live) {
      log('demo photo removed');
      setDemoPhoto(null);
      return;
    }
    setPhoto({ busy: true, error: '', removing: true });
    try {
      await saveProfileFields({ profilePhoto: '' });
      log('photo removed');
      setPhoto({ busy: false, error: '' });
      onSaved?.();
    } catch (err) {
      log.error('photo remove failed:', err?.response?.status || err?.message);
      setPhoto({
        busy: false,
        error: 'Your photo wasn’t removed. Check your connection and try again.',
      });
    }
  };
  // Live banner (2026-11-01): the camera button on the cover uploads an image (category profile_banner, scaled to
  // 2400 px by the backend) and saves profile.bannerImage. Without one the cover keeps its green art.
  const bannerRef = useRef(null);
  const [banner, setBanner] = useState({ busy: false, error: '' });
  const pickBanner = () => bannerRef.current?.click();
  const onBanner = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const problem = photoFileProblem(file);
    if (problem) {
      setBanner({ busy: false, error: problem });
      return;
    }
    setBanner({ busy: true, error: '' });
    try {
      const url = await uploadProfileBanner(file);
      await saveProfileFields({ bannerImage: url });
      log('banner saved');
      setBanner({ busy: false, error: '' });
      onSaved?.();
    } catch (err) {
      log.error('banner upload failed:', err?.response?.status || err?.message);
      setBanner({
        busy: false,
        error:
          err?.response?.status === 415
            ? uploadErrorMessage(
                err,
                'That file isn’t a real image. Choose a JPG, PNG, WebP or GIF image.'
              )
            : 'Your banner wasn’t uploaded. Check your connection and try again.',
      });
    }
  };
  const status = photo.error || banner.error;
  const statusBusy = photo.busy || banner.busy;
  // Preview modes (P-07 recruiter / PR-02 public / PR-04 recruiter + pitch hidden): same hero with no
  // edit affordances, different buttons + stats, and a "… see these buttons" sticker.
  const owner = mode === 'owner';
  const pv = owner ? null : PREVIEW_HERO[mode];
  const pitchHidden = mode === 'recruiter' && Boolean(profile?.updated);

  useEffect(() => {
    log('mount', { tab: profile?.tab, view: profile?.view, mode });
  }, [profile?.tab, profile?.view, mode]);

  const navigate = useNavigate();
  // Preview buttons. Public link (PR-02): Copy link copies the profile URL and shows the share modal's "Link copied"
  // state (SH-02); Join GTH opens sign-up. Recruiter preview (P-07): Shortlist / Download CV / Message are the
  // recruiter's own actions, shown for preview only (nothing to act on as the owner), so they only log.
  const previewAction = async (key) => {
    log('preview action', key);
    if (key === 'copy') {
      const ok = await copyText(PROFILE_URL);
      log('copy link', { ok });
      profile?.update?.({ share: 'copied' });
    } else if (key === 'join') {
      navigate('/get-started');
    }
  };
  const openPreview = () => {
    log('preview as recruiter ->', 'view=recruiter');
    profile?.update?.({ view: 'recruiter' });
  };
  const openShare = () => {
    log('share profile ->', 'share=open');
    profile?.update?.({ share: 'open' });
  };
  const openPitch = () => {
    log('pitch chip ->', 'tab=about');
    profile?.update?.({ tab: 'about' });
  };

  return (
    <div className="@container">
      <section
        aria-label="Profile header"
        className={classNames('relative overflow-hidden rounded-[24px] bg-white', SHELF)}
        style={{ '--av': 'clamp(84px, 7.64vw, 132px)' }}
      >
        {/* cover */}
        <div className="relative -mx-px -mt-px h-[clamp(112px,8.68vw,150px)] overflow-hidden bg-[#387440] playful:-mx-[1.5px] playful:-mt-[1.5px]">
          <FallbackImage
            src={h.banner}
            className="absolute inset-0 size-full object-cover"
            fallback={<CoverDoodles stripes={mode === 'public' || pitchHidden} />}
          />
          {status || statusBusy ? (
            <p
              role={status ? 'alert' : 'status'}
              className="absolute bottom-[10px] left-1/2 z-20 max-w-[90%] -translate-x-1/2 rounded-full bg-white px-[14px] py-[6px] text-center text-[13px] leading-[normal] font-semibold text-[#1c2a21]"
            >
              {status ||
                (banner.busy
                  ? 'Uploading your banner…'
                  : photo.removing
                    ? 'Removing your photo…'
                    : 'Uploading your photo…')}
            </p>
          ) : null}
          {owner && live ? (
            <>
              <button
                type="button"
                data-ax="banner"
                aria-label={
                  banner.busy ? 'Uploading banner' : h.banner ? 'Change banner' : 'Add a banner'
                }
                title="Wide images work best, about 1500 × 500"
                aria-busy={banner.busy || undefined}
                disabled={banner.busy}
                onClick={pickBanner}
                className={classNames(
                  'absolute top-[10px] right-[10px] z-10 flex size-[34px] cursor-pointer items-center justify-center rounded-full border border-[rgba(28,42,33,0.12)] bg-white/90 disabled:cursor-wait playful:border-[1.5px] playful:border-[#1c2a21]',
                  FOCUS
                )}
              >
                <ProfileCameraIcon className="size-[15px]" />
              </button>
              <input
                ref={bannerRef}
                type="file"
                accept={PHOTO_TYPES.join(',')}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
                onChange={onBanner}
              />
            </>
          ) : null}
          <Tag
            size={13}
            className="absolute top-[clamp(12px,1.39vw,24px)] left-[clamp(12px,1.85vw,32px)] z-10 playful:rotate-[5deg]"
          >
            {h.openToWork}
          </Tag>
          {mode === 'public' ? null : pitchHidden ? (
            <PitchHiddenTag />
          ) : h.pitch ? (
            <PitchChip onClick={openPitch} />
          ) : null}
        </div>

        <div className="flex flex-col px-[clamp(12px,1.85vw,32px)] pb-[clamp(16px,1.56vw,27px)] @5xl:flex-row @5xl:items-start">
          <div className="flex min-w-0 flex-col gap-x-[clamp(12px,1.4vw,24px)] @2xl:flex-row @5xl:flex-1">
            <ProfileAvatar
              editable={owner}
              onPick={pickPhoto}
              onRemove={removePhoto}
              hasPhoto={live ? Boolean(h.photo) : Boolean(demoPhoto)}
              busy={photo.busy}
              busyLabel={photo.removing ? 'Removing photo' : 'Uploading photo'}
              src={demoPhoto}
              savedAvatar={live && owner}
            />
            {owner ? (
              <input
                ref={fileRef}
                type="file"
                accept={PHOTO_TYPES.join(',')}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
                onChange={onPhoto}
              />
            ) : null}

            <div className="mt-[10px] flex min-w-0 flex-1 flex-col gap-[6px]">
              <div className="flex flex-wrap items-center gap-x-[10px] gap-y-[4px]">
                <h1
                  className={classNames(
                    DISPLAY,
                    'text-[clamp(26px,2.14vw,37px)] leading-[1.2] font-semibold whitespace-nowrap text-[#1c2a21]'
                  )}
                >
                  {h.name}
                </h1>
                {h.verified ? (
                  <span className="inline-flex items-center gap-[4px] rounded-full bg-[#ebf1ec] py-[4px] pr-[9px] pl-[7px] text-[12px] leading-[normal] font-semibold whitespace-nowrap text-[#2d5d33] playful:border playful:border-[rgba(28,42,33,0.35)]">
                    <ProfileVerifiedCheckIcon className="size-[13px]" />
                    {h.verified}
                  </span>
                ) : null}
                {owner && h.level ? <Tag className="playful:-rotate-3">{h.level}</Tag> : null}
              </div>
              {h.handle ? (
                <p className="text-[13px] leading-[normal] text-[#737373]">{h.handle}</p>
              ) : null}
              <p className="flex items-center gap-[6px] text-[16px] leading-[normal] font-medium text-[#1c2a21]">
                <span>{h.headline}</span>
                <ProfileGhanaFlagIcon className="size-[18px] shrink-0" />
              </p>
              <div className="flex flex-wrap gap-[8px] pt-[6px]">
                {h.chips.map((c) => (
                  <ProfileChip key={c.label} tone={c.tone} icon={c.icon}>
                    {c.label}
                  </ProfileChip>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-[16px] flex flex-wrap items-center justify-between gap-x-[22px] gap-y-[14px] @5xl:mt-[18px] @5xl:ml-[24px] @5xl:flex-col @5xl:items-end @5xl:justify-start @5xl:gap-[28px]">
            <div className="flex flex-wrap items-center gap-[10px] pb-[4px]">
              {owner ? (
                <>
                  <Button variant="tertiary" size="sm" data-ax="preview" onClick={openPreview}>
                    {h.actions.preview}
                  </Button>
                  <Button variant="primary" size="sm" data-ax="share" onClick={openShare}>
                    {h.actions.share}
                  </Button>
                </>
              ) : (
                pv.actions.map((a) => (
                  <Button
                    key={a.key}
                    variant={a.tone}
                    size="sm"
                    onClick={() => previewAction(a.key)}
                  >
                    {a.label}
                  </Button>
                ))
              )}
            </div>
            <div className="flex items-center gap-[22px]">
              {(owner ? h.stats : pv.stats).map((s) => (
                <Stat key={s.label} {...s} />
              ))}
            </div>
          </div>
        </div>
        {pv ? (
          <Tag
            tone="white"
            className="absolute top-[calc(clamp(112px,8.68vw,150px)-25px)] right-[clamp(12px,3.1%,41px)] z-10 hidden @5xl:inline-flex playful:-rotate-3"
          >
            {pv.sticker}
          </Tag>
        ) : null}
      </section>
    </div>
  );
};

export default ProfileHeader;
