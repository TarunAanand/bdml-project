import React, { useState } from 'react';
import { UserPreferences } from './types/movie';
import { UserOnboarding } from './components/UserOnboarding';
import { Dashboard } from './components/Dashboard';

function App() {
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);

  const handleOnboardingComplete = (preferences: UserPreferences) => {
    setUserPreferences(preferences);
  };

  const handleUpdatePreferences = (preferences: UserPreferences) => {
    setUserPreferences(preferences);
  };

  return (
    <div className="min-h-screen">
      {!userPreferences ? (
        <UserOnboarding onComplete={handleOnboardingComplete} />
      ) : (
        <Dashboard 
          userPreferences={userPreferences} 
          onUpdatePreferences={handleUpdatePreferences}
        />
      )}
    </div>
  );
}

export default App;