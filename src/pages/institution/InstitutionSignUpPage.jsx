import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInstitutionState } from '../../components/sections/institution/institutionState.js';
import { useInstitutionSessionState } from '../../components/sections/institution/institutionSessionStore.js';
import InstitutionCodeDialog from '../../components/sections/institution/onboarding/InstitutionCodeDialog.jsx';
import InstitutionDetailsForm from '../../components/sections/institution/onboarding/InstitutionDetailsForm.jsx';
import InstitutionDuplicateDialog from '../../components/sections/institution/onboarding/InstitutionDuplicateDialog.jsx';
import InstitutionSignUpLayout from '../../components/sections/institution/onboarding/InstitutionSignUpLayout.jsx';
import InstitutionVerifiedDialog from '../../components/sections/institution/onboarding/InstitutionVerifiedDialog.jsx';
import InstitutionVerifyForm from '../../components/sections/institution/onboarding/InstitutionVerifyForm.jsx';
import { getApiErrorCode } from '../../services/apiErrors.js';
import {
  apiMessage,
  institutionSignupCheck,
  registerPortalInstitution,
  sendInstitutionCode,
  uploadInstitutionCrest,
  verifyInstitutionCode,
} from '../../services/institutionPortal.api.js';
import { debug } from '../../utils/debug.js';

const log = debug('InstitutionSignUpPage');

/*
 * InstitutionSignUpPage — /institution/sign-up (Figma 11.1.1a 8589:8, a2 8589:482, b 8589:932, b2 8744:428424, c 8589:1478, d 8589:1937). Package A.
 * The onboarding layout (nav + step header + form column + green panel), not the rail: the visitor is not signed in yet.
 * Live flow:
 *   step 03  details form -> POST /api/institution-signup/check (GES number / email already on GTH -> "already on GTH" dialog / field error)
 *   step 04  ?step=verify: phone + work email + the three consent boxes -> POST /auth/contact-verification/send -> code dialog
 *            code -> POST /auth/contact-verification/verify -> POST /auth/register-organization-with-contact (education organisation, you as its admin,
 *            signed in) -> crest uploaded (optional) -> "Email verified" dialog -> /institution/accreditation
 * The password and the crest stay in memory only: a page reload goes back to step 03.
 */

const InstitutionSignUpPage = () => {
  const data = useInstitutionState();
  const navigate = useNavigate();
  const session = useInstitutionSessionState();
  const [details, setDetails] = useState(null);
  const [crestFile, setCrestFile] = useState(null);
  const [contact, setContact] = useState(null);
  const [challenge, setChallenge] = useState(null);
  const [duplicate, setDuplicate] = useState(null);
  const [registered, setRegistered] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const verificationToken = useRef(null);
  // step 04 needs the details of step 03 (kept in memory only)
  const verifyStep = Boolean(details) && data.params.get('step') === 'verify';

  useEffect(() => {
    log('mount', { step: verifyStep ? 'verify' : 'institution' });
  }, [verifyStep]);

  const toDetails = async (values, crest) => {
    setBusy(true);
    try {
      const check = await institutionSignupCheck({
        gesNumber: values.gesNumber,
        email: values.email,
      });
      if (check?.taken === 'gesNumber') {
        setDuplicate({
          name: check.name,
          registeredOn: check.registeredOn
            ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(
                new Date(check.registeredOn)
              )
            : 'an earlier date',
        });
        return null;
      }
      if (check?.taken === 'email') {
        return {
          field: 'email',
          message: 'An account already uses this email. Log in instead, or use another work email.',
        };
      }
      setDetails(values);
      setCrestFile(crest);
      setError('');
      data.update({ step: 'verify' });
      return null;
    } catch (err) {
      return { field: 'name', message: apiMessage(err) };
    } finally {
      setBusy(false);
    }
  };

  const sendCode = async (values) => {
    setBusy(true);
    setError('');
    try {
      const out = await sendInstitutionCode({
        email: values.email.trim().toLowerCase(),
        firstName: details.contactName.split(/\s+/)[0],
        phone: values.phone,
      });
      // a new code can go to another address: the earlier email's proof no longer counts
      verificationToken.current = null;
      setContact(values);
      setChallenge({
        token: out.challengeToken,
        masked: out.maskedEmail || values.email,
        bothCodes: Boolean(out.requiresBothCodes),
      });
      log('code sent');
    } catch (err) {
      setError(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const verifyAndRegister = async (code, smsCode) => {
    try {
      if (!verificationToken.current) {
        const v = await verifyInstitutionCode({
          challengeToken: challenge.token,
          otp: code,
          smsOtp: smsCode,
        });
        verificationToken.current = v.verificationToken;
      }
    } catch (err) {
      const c = getApiErrorCode(err);
      if (c === 'SMS_OTP_REQUIRED') return 'sms-required';
      return c === 'OTP_INVALID' ? 'wrong' : apiMessage(err);
    }
    try {
      const out = await registerPortalInstitution({
        details: { ...details, email: contact.email },
        contact,
        verificationToken: verificationToken.current,
      });
      if (crestFile && out.loggedIn) {
        await uploadInstitutionCrest(crestFile).catch((err) =>
          log('crest upload failed', apiMessage(err))
        );
      }
      const me = out.loggedIn ? await session?.reload?.() : null;
      setChallenge(null);
      // GTH staff can make accreditation optional (ADR-05): the portal is then open straight away.
      setRegistered({
        ...out,
        optional: Boolean(me?.verify?.required === false && me?.verify?.portalOpen),
      });
      return true;
    } catch (err) {
      const c = getApiErrorCode(err);
      if (c === 'CONTACT_NOT_VERIFIED') verificationToken.current = null;
      if (c === 'USER_EXISTS')
        return 'An account already uses this email. Log in instead, or use another work email.';
      if (c === 'ORGANIZATION_EXISTS')
        return 'This institution is already registered. Log in instead, or contact support.';
      return apiMessage(err);
    }
  };

  return (
    <InstitutionSignUpLayout
      stepKey={verifyStep ? 'verify' : 'institution'}
      variant={verifyStep ? 'verify' : duplicate ? 'registered' : 'details'}
    >
      {verifyStep ? (
        <InstitutionVerifyForm
          initial={contact || { email: details.email }}
          verified={Boolean(registered)}
          busy={busy}
          error={error}
          onSend={sendCode}
          onBack={() => data.update({ step: null })}
        />
      ) : (
        <InstitutionDetailsForm
          key={details ? 'back' : 'new'}
          initial={details}
          initialCrest={crestFile}
          busy={busy}
          onContinue={toDetails}
        />
      )}
      {duplicate ? (
        <InstitutionDuplicateDialog
          institutionName={duplicate.name}
          registeredOn={duplicate.registeredOn}
          onClose={() => setDuplicate(null)}
        />
      ) : null}
      {challenge ? (
        <InstitutionCodeDialog
          key={challenge.token}
          masked={challenge.masked}
          bothCodes={challenge.bothCodes}
          onSubmit={verifyAndRegister}
          onResend={async () => {
            try {
              const out = await sendInstitutionCode({
                email: contact.email.trim().toLowerCase(),
                firstName: details.contactName.split(/\s+/)[0],
                phone: contact.phone,
              });
              verificationToken.current = null;
              setChallenge((c) => ({
                ...c,
                token: out.challengeToken,
                masked: out.maskedEmail || c.masked,
                bothCodes: Boolean(out.requiresBothCodes),
              }));
              return null;
            } catch (err) {
              return apiMessage(err);
            }
          }}
          onClose={() => setChallenge(null)}
        />
      ) : null}
      {registered ? (
        <InstitutionVerifiedDialog
          institutionName={details.name}
          optional={registered.optional}
          onContinue={() =>
            navigate(
              !registered.loggedIn
                ? '/login'
                : registered.optional
                  ? '/institution'
                  : '/institution/accreditation'
            )
          }
          onClose={() =>
            navigate(
              !registered.loggedIn
                ? '/login'
                : registered.optional
                  ? '/institution'
                  : '/institution/accreditation'
            )
          }
        />
      ) : null}
    </InstitutionSignUpLayout>
  );
};

export default InstitutionSignUpPage;
