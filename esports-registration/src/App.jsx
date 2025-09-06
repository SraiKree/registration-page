import React, { useState } from 'react';
import logoImage from './assets/img/logo.png';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- Helper Components ---

// A reusable styled input component
const FormInput = ({ id, label, value, onChange, placeholder, type = "text" }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">
            {label}
        </label>
        <input
            type={type}
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-gray-900/50 border-2 border-gray-700 rounded-lg text-white px-4 py-3 placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition duration-300"
        />
    </div>
);

// A cool, glowing divider line with custom logo
const GlowDivider = ({ logo, logoSize = "w-8 h-8", logoColor = "text-red-500" }) => (
    <div className="relative my-6">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]" />
        </div>
        <div className="relative flex justify-center">
            <span className="bg-gray-800 px-4 py-2 rounded-full border-2 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:shadow-[0_0_20px_rgba(239,68,68,0.6)] transition-all duration-300">
                {logo ? (
                    <div className={`${logoSize} ${logoColor} flex items-center justify-center`}>
                        {logo}
                    </div>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16" className={logoColor}>
                        <path d="M8 1.05a7 7 0 0 1 4.793 12.023l-1.558.877a5.5 5.5 0 1 0-6.47 0l-1.558-.877A7 7 0 0 1 8 1.05z"/>
                    </svg>
                )}
            </span>
        </div>
    </div>
);

// Sortable Map Item Component
const SortableMapItem = ({ id, map, index }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 mb-3 cursor-grab hover:bg-gray-600/50 transition-colors duration-200 hover:border-red-500/50 hover:shadow-[0_0_10px_rgba(239,68,68,0.2)]"
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center text-red-400 font-bold text-sm">
                        {index + 1}
                    </div>
                    <span className="text-white font-medium">{map}</span>
                </div>
                <div className="text-gray-400 text-sm">
                    Priority {index + 1}
                </div>
            </div>
        </div>
    );
};

// Map Preference Board Component
const MapPreferenceBoard = ({ maps, onMapsChange }) => {
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (active.id !== over.id) {
            const oldIndex = maps.findIndex((map) => map.id === active.id);
            const newIndex = maps.findIndex((map) => map.id === over.id);

            const newMaps = arrayMove(maps, oldIndex, newIndex);
            onMapsChange(newMaps);
        }
    };

    return (
        <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                Map Preference Ranking
            </h4>
            <p className="text-gray-400 text-sm mb-6">Drag and drop to rank your team's map preferences. Top map has highest priority.</p>
            
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext items={maps.map(map => map.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                        {maps.map((map, index) => (
                            <SortableMapItem
                                key={map.id}
                                id={map.id}
                                map={map.name}
                                index={index}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>
        </div>
    );
};

// --- Main Registration Form Component ---

function RegistrationForm() {
    const [squadName, setSquadName] = useState('');
    const [email, setEmail] = useState('');
    const [players, setPlayers] = useState(Array(5).fill(''));
    const [errors, setErrors] = useState({});
    
    // Map preferences state
    const [mapPreferences, setMapPreferences] = useState([
        { id: 'map1', name: 'Lotus' },
        { id: 'map2', name: 'Bind' },
        { id: 'map3', name: 'Abyss' },
        { id: 'map4', name: 'Haven' },
        { id: 'map5', name: 'Split' },
        { id: 'map6', name: 'Ascent' },
        { id: 'map7', name: 'Icebox' },
        { id: 'map8', name: 'Breeze' },
        { id: 'map9', name: 'Fracture' },
        { id: 'map10', name: 'Pearl' },
        { id: 'map11', name: 'Sunset' },
        { id: 'map12', name: 'Corrode' },
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handlePlayerChange = (index, value) => {
        const newPlayers = [...players];
        newPlayers[index] = value;
        setPlayers(newPlayers);
    };

    const validateForm = () => {
        const newErrors = {};
        if (!squadName.trim()) newErrors.squadName = "Squad Name is required.";
        if (!email.trim()) {
            newErrors.email = "Contact Email is required.";
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = "Email address is invalid.";
        }
        players.forEach((player, index) => {
            if (!player.trim()) {
                newErrors[`player${index}`] = `Player ${index + 1}'s username is required.`;
            }
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);

        // --- MERN Stack Integration Point ---
        // This is where you would send data to your backend API.
        // We simulate a network delay here.
        setTimeout(() => {
            console.log("Form Submitted:", { 
                squadName, 
                email, 
                players: players.filter(p => p.trim() !== ''),
                mapPreferences: mapPreferences.map((map, index) => ({
                    map: map.name,
                    priority: index + 1
                }))
            });
            setIsLoading(false);
            setIsSuccess(true);
        }, 2000);
    };

    if (isSuccess) {
        return (
            <div className="bg-black text-white min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-lg text-center bg-gray-800/50 backdrop-blur-sm border-2 border-green-500 rounded-lg p-8 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                    <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <h2 className="text-3xl font-bold mb-2">All set!</h2>
                    <p className="text-gray-300 mb-6">Your squad, <span className="font-bold text-red-500">{squadName}</span>, is ready for action. Practice hard and good luck!</p>
                    <p className="text-gray-400">A confirmation has been sent to <span className="font-semibold text-gray-200">{email}</span>.</p>
                </div>
            </div>
        );
    }

  return (
        <div className="bg-black text-white min-h-screen flex items-center justify-center p-4 font-sans" style={{ background: 'radial-gradient(circle at top, #1a0000 0%, #000000 40%)' }}>
            <div className="w-full max-w-2xl bg-gray-800/50 backdrop-blur-sm border-2 border-red-500/50 rounded-lg p-8 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-red-500 tracking-wider uppercase">Register your squad!</h1>
                    <p className="text-gray-400 mt-2">Assemble your squad and enter the arena.</p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="space-y-6">
                        <h3 className="text-xl font-semibold text-white border-l-4 border-
                        red-500 pl-4">Team Details</h3>
                        <FormInput id="squadName" label="Squad Name" value={squadName} onChange={(e) => setSquadName(e.target.value)} placeholder="e.g., Red Flowers" />
                        {errors.squadName && <p className="text-red-400 text-sm -mt-4">{errors.squadName}</p>}

                        <FormInput id="email" label="Team Captain's Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="captain@example.com" type="email" />
                        {errors.email && <p className="text-red-400 text-sm -mt-4">{errors.email}</p>}

                        <GlowDivider 
                            logo={
                                <img 
                                    src={logoImage} 
                                    alt="Logo" 
                                    className="w-full h-full object-contain"
                                />
                            }
                            logoSize="w-12 h-12"
                            logoColor="text-red-400"
                        />

                        <h3 className="text-xl font-semibold text-white border-l-4 border-red-500 pl-4">Player Roster (5 Members)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                            {players.map((player, index) => (
                                <div key={index}>
                                    <FormInput
                                        id={`player${index}`}
                                        label={`Player ${index + 1} Username`}
                                        value={player}
                                        onChange={(e) => handlePlayerChange(index, e.target.value)}
                                        placeholder={`Enter username`}
                                    />
                                    {errors[`player${index}`] && <p className="text-red-400 text-sm mt-1">{errors[`player${index}`]}</p>}
                                </div>
                            ))}
                        </div>

                        <GlowDivider 
                            logo={
                                <img 
                                    src={logoImage} 
                                    alt="Logo" 
                                    className="w-full h-full object-contain"
                                />
                            }
                            logoSize="w-12 h-12"
                            logoColor="text-red-400"
                        />

                        <h3 className="text-xl font-semibold text-white border-l-4 border-red-500 pl-4">Map Preferences</h3>
                        <MapPreferenceBoard 
                            maps={mapPreferences} 
                            onMapsChange={setMapPreferences} 
                        />

                        <div className="pt-6">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center items-center bg-red-600 text-white font-bold text-lg py-4 px-6 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all duration-300 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed group"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Register Squad
                                        <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
      </div>
      </div>
    );
}

export default RegistrationForm;

