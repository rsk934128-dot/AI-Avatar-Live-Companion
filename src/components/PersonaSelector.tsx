import React from 'react';
import { Persona, PersonaId } from '../types';
import { PERSONAS } from '../data/personas';
import { GraduationCap, Briefcase, Heart, Dumbbell, Cpu, Check, Sparkles, Crown } from 'lucide-react';

interface PersonaSelectorProps {
  selectedPersonaId: PersonaId;
  onSelectPersona: (persona: Persona) => void;
  language: 'en' | 'bn';
  disabled?: boolean;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({
  selectedPersonaId,
  onSelectPersona,
  language,
  disabled = false
}) => {
  const getCategoryIcon = (category: Persona['category']) => {
    switch (category) {
      case 'founder':
        return <Crown className="w-4 h-4 text-red-400" />;
      case 'education':
        return <GraduationCap className="w-4 h-4 text-blue-400" />;
      case 'executive':
        return <Briefcase className="w-4 h-4 text-emerald-400" />;
      case 'companion':
        return <Heart className="w-4 h-4 text-pink-400" />;
      case 'fitness':
        return <Dumbbell className="w-4 h-4 text-amber-400" />;
      case 'tech':
        return <Cpu className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {language === 'bn' ? 'লাইভ হিউম্যান পার্সোনা ও অবতার নির্বাচন' : 'Select Live Human Persona'}
        </h3>
        <span className="text-[11px] text-slate-500">6 Verified Personalities</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {PERSONAS.map(persona => {
          const isSelected = selectedPersonaId === persona.id;
          return (
            <button
              key={persona.id}
              id={`select-persona-${persona.id}`}
              disabled={disabled}
              onClick={() => onSelectPersona(persona)}
              className={`p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between relative group ${
                isSelected
                  ? 'bg-slate-900 border-blue-500 shadow-lg ring-2 ring-blue-500/20'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {/* Active check indicator */}
              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white shadow">
                  <Check className="w-3 h-3" />
                </div>
              )}

              <div>
                {/* Persona Header & Real Photo Thumbnail Preview */}
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-slate-700 shadow shrink-0">
                    {persona.photoUrl ? (
                      <img
                        src={persona.photoUrl}
                        alt={persona.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{ backgroundColor: `${persona.avatarTheme.accentColor}25` }}
                      >
                        {getCategoryIcon(persona.category)}
                      </div>
                    )}
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold flex items-center gap-1 border ${
                    persona.gender === 'female' 
                      ? 'bg-pink-500/20 text-pink-300 border-pink-500/30' 
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}>
                    {language === 'bn' 
                      ? (persona.gender === 'female' ? '👩 মেয়ে' : '👨 ছেলে')
                      : (persona.gender === 'female' ? '👩 Female' : '👨 Male')}
                  </span>
                </div>

                {/* Name & Bengali Name */}
                <h4 className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                  {persona.name}
                </h4>
                <div className="text-[11px] text-slate-400 font-medium">
                  {persona.bengaliName}
                </div>

                {/* Role */}
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-snug">
                  {language === 'bn' ? persona.bengaliRole : persona.role}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

