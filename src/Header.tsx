import React from 'react';
import { Wifi, WifiOff, User } from 'lucide-react';

type UserRole = 'SUBMITTER' | 'APPROVER' | 'SYS_ADMIN';

interface OfflineIndicatorProps {
  isOnline: boolean;
  setIsOnline: React.Dispatch<React.SetStateAction<boolean>>;
  offlineQueueCount: number;
  setOfflineQueueCount: React.Dispatch<React.SetStateAction<number>>;
  triggerToast: (message: string) => void;
}

interface PersonaSwitcherProps {
  role: UserRole;
  setRole: React.Dispatch<React.SetStateAction<UserRole>>;
}

interface NotificationProps {
  notification: string;
}

interface HeaderProps {
  notification?: string;
  offlineIndicator: Omit<OfflineIndicatorProps, 'setOfflineQueueCount'> & {
    setOfflineQueueCount: React.Dispatch<React.SetStateAction<number>>;
  };
  personaSwitcher: PersonaSwitcherProps;
}


const Notification = ({ notification }: NotificationProps) => (
  <div>{notification}</div>
);

const OfflineIndicator = ({
  isOnline,
  setIsOnline,
  offlineQueueCount,
  setOfflineQueueCount,
  triggerToast,
}: OfflineIndicatorProps) => {
  const handleToggleConnection = () => {
    const nextOnlineState = !isOnline;

    setIsOnline(nextOnlineState);

    if (nextOnlineState && offlineQueueCount > 0) {
      triggerToast(
        `Reconnected! Synced ${offlineQueueCount} offline mutations.`
      );

      setOfflineQueueCount(0);
    }
  };

  return (
    <button
      onClick={handleToggleConnection}
      className={`flex items-center space-x-2 text-xs px-3 py-1.5 rounded-md border transition ${
        isOnline
          ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400'
          : 'bg-amber-950/60 border-amber-800 text-amber-400'
      }`}
    >
      {isOnline ? (
        <Wifi className="w-3.5 h-3.5" />
      ) : (
        <WifiOff className="w-3.5 h-3.5" />
      )}

      <span>
        {isOnline
          ? 'Online'
          : `Offline (${offlineQueueCount} Queued)`}
      </span>
    </button>
  );
};

const PersonaSwitcher = ({
  role,
  setRole,
}: PersonaSwitcherProps) => {
  const roles: UserRole[] = [
    'SUBMITTER',
    'APPROVER',
    'SYS_ADMIN',
  ];

  const getRoleLabel = (userRole: UserRole) => {
    switch (userRole) {
      case 'SUBMITTER':
        return 'Submitter';

      case 'APPROVER':
        return 'Approver';

      case 'SYS_ADMIN':
        return 'Admin';

      default:
        return userRole;
    }
  };

  return (
    <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700">
      <span className="text-xs font-medium text-slate-400 px-2 flex items-center gap-1">
        <User className="w-3.5 h-3.5" />
        Persona:
      </span>

      {roles.map((userRole) => (
        <button
          key={userRole}
          onClick={() => setRole(userRole)}
          className={`text-xs px-3 py-1 rounded-md font-medium transition ${
            role === userRole
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
        >
          {getRoleLabel(userRole)}
        </button>
      ))}
    </div>
  );
};

export const Header = ({
  notification,
  offlineIndicator,
  personaSwitcher,
}: HeaderProps) => {
  return (
    <header className="flex items-center justify-between">
      {/* Header Branding */}
      <div>
        <h1 className="text-xl font-bold text-white">
          ABC Insurance
        </h1>

        <p className="text-sm text-slate-400">
          Modern Adjudication Workspace
        </p>
      </div>

      {/* Toast Notification */}
      {notification && (
        <Notification notification={notification} />
      )}

      {/* Header Actions */}
      <div className="flex items-center space-x-6">
        <OfflineIndicator {...offlineIndicator} />

        <PersonaSwitcher {...personaSwitcher} />
      </div>
    </header>
  );
};
