// Wrong: at every change in the storage a tab asks the server who is logged in, so a tab on the login screen can log itself in
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  useEffect(() => {
    function handleStorage() {
      const member = currentMember();
      setView((current) => {
        if (current.member && !member) return { member: null, message: 'You logged out in another tab.' };
        return member ? { member } : current;
      });
    }
    tab.addEventListener('storage', handleStorage);
    return () => tab.removeEventListener('storage', handleStorage);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    // The event comes only when the value changes, so every logout writes a new one.
    tab.localStorage.setItem('club-logged-out-at', String(Date.now()));
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
