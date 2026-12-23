import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSpaces } from '../../../../services/spaces.api.js';
import { useParentMe } from '../live/parentLive.js';

/*
 * useParentCareer — what the parent shell knows about the account's own career space, in one place (ParentFrame, sidebar, rail,
 * phone menu, profile menu, notifications all read it):
 *   career      'talent' (the account holds a talent role: switching is offered) | 'none' (no career profile yet: "Build my career profile")
 *   live        signed in, not a frame URL (same rule as useParentMe)
 *   goCareer()  live: PUT /users/me/entities/switch to the talent role, then the talent home; frames and demos: Emma's sample home
 *               (`/home?as=emma`), as drawn
 *   careerLink  { to, onClick } to spread on a <Link>: the sample goes to /home?as=emma, a signed-in parent switches (never a bare
 *               link to /home, which SignInGate would bounce back to /parent)
 *   switching   a switch is running (the buttons show it and ignore a second tap)
 *
 * Live, the entities list (GET /users/me/entities) is the authority for "holds both roles"; until it has loaded, or if it fails, the
 * parent profile's hasCareerProfile flag decides, and a switch that then cannot find the role says so instead of doing nothing.
 */
export const useParentCareer = () => {
  const me = useParentMe();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const spaces = useSpaces({ live: me.live });
  let career;
  if (!me.live) career = params.get('career') === 'none' ? 'none' : 'talent';
  else if (spaces.ready) career = spaces.hasCareer ? 'talent' : 'none';
  else career = me.data?.parent?.hasCareerProfile ? 'talent' : 'none';

  const goCareer = () => {
    if (me.live) return spaces.switchTo('career');
    navigate('/home?as=emma');
    return undefined;
  };
  const careerLink = me.live
    ? {
        to: '/home',
        onClick: (e) => {
          e.preventDefault();
          spaces.switchTo('career');
        },
      }
    : { to: '/home?as=emma' };

  return {
    live: me.live,
    career,
    goCareer,
    careerLink,
    switching: spaces.switching,
    spaces,
  };
};
