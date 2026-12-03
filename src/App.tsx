import React, { useState, useEffect } from 'react';
import { Persona, DriveFile, LanguageMode, AppUser, VirtualBackground } from './types';
import { PERSONAS, INITIAL_DRIVE_FILES } from './data/personas';
import { VIRTUAL_BACKGROUNDS } from './data/backgrounds';
import { Header } from './components/Header';
import { CallLobby } from './components/CallLobby';
import { VideoCallRoom } from './components/VideoCallRoom';
import { DriveModal } from './components/DriveModal';
import { SSCCoPilotModal } from './components/SSCCoPilotModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileDrawer } from './components/UserProfileDrawer';
import { HumanProfileModal } from './components/HumanProfileModal';
import { AuthAPI, UserDataAPI } from './lib/firebase';
import { AvatarVoiceSynthesizer } from './utils/audio';

export default function App() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<Persona>(PERSONAS[0]);
  const [selectedBackground, setSelectedBackground] = useState<VirtualBackground>(VIRTUAL_BACKGROUNDS[0]);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isInCall, setIsInCall] = useState(false);
  const [language, setLanguage] = useState<LanguageMode>('bn'); // default to Bengali as user requested in Bengali
  const [activeDriveFile, setActiveDriveFile] = useState<DriveFile | null>(INITIAL_DRIVE_FILES[0]);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isSSCModalOpen, setIsSSCModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [isHumanProfileModalOpen, setIsHumanProfileModalOpen] = useState(false);

  // Initialize Speech Synthesis Voices
  useEffect(() => {
    AvatarVoiceSynthesizer.init();
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = AuthAPI.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Load user settings if any
        try {
          const settings = await UserDataAPI.getUserSettings(currentUser.uid);
          if (settings) {
            if (settings.preferredLanguage) setLanguage(settings.preferredLanguage);
            if (settings.speechRate) setSpeechRate(settings.speechRate);
            if (settings.favoritePersonaId) {
              const matched = PERSONAS.find(p => p.id === settings.favoritePersonaId);
              if (matched) setSelectedPersona(matched);
            }
          }
        } catch {
          // fallback
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const toggleLanguage = () => {
    const nextLang: LanguageMode = language === 'en' ? 'bn' : 'en';
    setLanguage(nextLang);
    if (user) {
      UserDataAPI.saveUserSettings(user.uid, {
        preferredLanguage: nextLang,
        favoritePersonaId: selectedPersona.id,
        autoVoiceSpeech: true,
        spatialVisionEnabled: true,
        cameraPerspective: 'normal',
        speechPitch: selectedPersona.voiceSettings.pitch,
        speechRate: selectedPersona.voiceSettings.rate
      });
    }
  };

  const handleSelectPersona = (persona: Persona) => {
    setSelectedPersona(persona);
    if (user) {
      UserDataAPI.saveUserSettings(user.uid, {
        preferredLanguage: language,
        favoritePersonaId: persona.id,
        autoVoiceSpeech: true,
        spatialVisionEnabled: true,
        cameraPerspective: 'normal',
        speechPitch: persona.voiceSettings.pitch,
        speechRate: persona.voiceSettings.rate
      });
    }
  };

  const handleStartCall = () => {
    setIsInCall(true);
  };

  const handleEndCall = () => {
    setIsInCall(false);
  };

  const handleLogout = async () => {
    await AuthAPI.logout();
    setUser(null);
  };

  const handleUpdateSpeechRate = (rate: number) => {
    setSpeechRate(rate);
    if (user) {
      UserDataAPI.saveUserSettings(user.uid, {
        preferredLanguage: language,
        favoritePersonaId: selectedPersona.id,
        autoVoiceSpeech: true,
        spatialVisionEnabled: true,
        cameraPerspective: 'normal',
        speechPitch: selectedPersona.voiceSettings.pitch,
        speechRate: rate
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <Header
        language={language}
        onToggleLanguage={toggleLanguage}
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        onOpenSSCModal={() => setIsSSCModalOpen(true)}
        activeDriveFile={activeDriveFile}
        isInCall={isInCall}
        user={user}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenProfileDrawer={() => setIsProfileDrawerOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col justify-between overflow-hidden">
        {isInCall ? (
          <VideoCallRoom
            persona={selectedPersona}
            virtualBackground={selectedBackground}
            speechRate={speechRate}
            language={language}
            onToggleLanguage={toggleLanguage}
            onEndCall={handleEndCall}
            activeDriveFile={activeDriveFile}
            onOpenDriveModal={() => setIsDriveModalOpen(true)}
            onOpenSSCModal={() => setIsSSCModalOpen(true)}
            onClearDriveFile={() => setActiveDriveFile(null)}
            user={user}
            onOpenHumanProfileModal={() => setIsHumanProfileModalOpen(true)}
          />
        ) : (
          <CallLobby
            selectedPersona={selectedPersona}
            onSelectPersona={handleSelectPersona}
            selectedBackground={selectedBackground}
            onSelectBackground={setSelectedBackground}
            onStartCall={handleStartCall}
            language={language}
            activeDriveFile={activeDriveFile}
            onOpenDriveModal={() => setIsDriveModalOpen(true)}
            onOpenSSCModal={() => setIsSSCModalOpen(true)}
            user={user}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onOpenProfileDrawer={() => setIsProfileDrawerOpen(true)}
            onOpenHumanProfileModal={() => setIsHumanProfileModalOpen(true)}
          />
        )}
      </main>

      {/* Human Official Profile & Ecosystem Modal */}
      <HumanProfileModal
        isOpen={isHumanProfileModalOpen}
        onClose={() => setIsHumanProfileModalOpen(false)}
        persona={selectedPersona}
        language={language}
        onStartCall={() => {
          setIsHumanProfileModalOpen(false);
          handleStartCall();
        }}
      />

      {/* SSC Science 9-10 Golden A+ Master Modal */}
      <SSCCoPilotModal
        isOpen={isSSCModalOpen}
        onClose={() => setIsSSCModalOpen(false)}
        onSelectDriveFile={file => setActiveDriveFile(file)}
        language={language}
      />

      {/* Google Drive Integration Modal */}
      <DriveModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
        selectedFile={activeDriveFile}
        onSelectFile={file => setActiveDriveFile(file)}
        language={language}
      />

      {/* Firebase Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          setIsAuthModalOpen(false);
        }}
        language={language}
      />

      {/* User Profile & Saved History Drawer */}
      {user && (
        <UserProfileDrawer
          isOpen={isProfileDrawerOpen}
          onClose={() => setIsProfileDrawerOpen(false)}
          user={user}
          onLogout={handleLogout}
          language={language}
          onSelectPersona={handleSelectPersona}
          speechRate={speechRate}
          onUpdateSpeechRate={handleUpdateSpeechRate}
        />
      )}
    </div>
  );
}
