// Wrong: a new tab finds an old logout in the storage and shows the message
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({
    member: currentMember(),
    message: tab.localStorage.getItem('club-logged-out-at') ? 'You logged out in another tab.' : undefined,
  }));

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== 'club-logged-out-at' || event.newValue === null) return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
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
