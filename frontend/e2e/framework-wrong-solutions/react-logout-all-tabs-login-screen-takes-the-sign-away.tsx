// Wrong: a tab on the login screen that hears of a logout takes the sign out of the storage
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

const KEY = 'club-logged-out-at';

export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));
  const viewRef = useRef(view);
  viewRef.current = view;

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== KEY || event.newValue === null) return;
      if (!viewRef.current.member) {
        tab.localStorage.removeItem(KEY);
        return;
      }
      setView({ member: null, message: 'You logged out in another tab.' });
    };
    tab.addEventListener('storage', onStorage);
    return () => tab.removeEventListener('storage', onStorage);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    tab.localStorage.setItem(KEY, String(Date.now()));
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
