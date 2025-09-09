import React, { useState, useEffect } from "react";
import logoImage from "./assets/img/logo.png";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { supabase } from "./lib/supabaseClient";

// ----------------- Helper Components -----------------
const FormInput = ({ id, label, value, onChange, placeholder, type = "text", required = false }) => (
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
      required={required}
      className="w-full bg-gray-900/50 border-2 border-gray-700 rounded-lg text-white px-4 py-3 placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition duration-300"
    />
  </div>
);

const GlowDivider = ({ logo, logoSize = "w-8 h-8", logoColor = "text-red-500" }) => (
  <div className="relative my-6">
    <div className="absolute inset-0 flex items-center" aria-hidden="true">
      <div className="w-full border-t border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]" />
    </div>
    <div className="relative flex justify-center">
      <span className="bg-gray-800 px-4 py-2 rounded-full border-2 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:shadow-[0_0_20px_rgba(239,68,68,0.6)] transition-all duration-300">
        {logo ? (
          <div className={`${logoSize} ${logoColor} flex items-center justify-center`}>{logo}</div>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16" className={logoColor}>
            <path d="M8 1.05a7 7 0 0 1 4.793 12.023l-1.558.877a5.5 5.5 0 1 0-6.47 0l-1.558-.877A7 7 0 0 1 8 1.05z" />
          </svg>
        )}
      </span>
    </div>
  </div>
);

const SortableMapItem = ({ id, map, index }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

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
        <div className="text-gray-400 text-sm">Priority {index + 1}</div>
      </div>
    </div>
  );
};

const MapPreferenceBoard = ({ maps, onMapsChange }) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = maps.findIndex((map) => map.id === active.id);
      const newIndex = maps.findIndex((map) => map.id === over.id);
      onMapsChange(arrayMove(maps, oldIndex, newIndex));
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

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={maps.map((map) => map.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {maps.map((map, index) => (
              <SortableMapItem key={map.id} id={map.id} map={map.name} index={index} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};

// ----------------- Main App -----------------
function App() {
  const emptyMember = () => ({ name: "", phone: "", email: "", roll: "", rank: "", ign: "" });

  const [teamName, setTeamName] = useState("");
  const [leader, setLeader] = useState(emptyMember());
  const [members, setMembers] = useState(Array.from({ length: 4 }, () => emptyMember()));
  const [mapPreferences, setMapPreferences] = useState([
    { id: "map1", name: "Lotus" },
    { id: "map2", name: "Bind" },
    { id: "map3", name: "Abyss" },
    { id: "map4", name: "Haven" },
    { id: "map5", name: "Split" },
    { id: "map6", name: "Ascent" },
    { id: "map7", name: "Icebox" },
    { id: "map8", name: "Breeze" },
    { id: "map9", name: "Fracture" },
    { id: "map10", name: "Pearl" },
    { id: "map11", name: "Sunset" },
    { id: "map12", name: "Corrode" },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredTeamName, setRegisteredTeamName] = useState("");
  const [registeredTeams, setRegisteredTeams] = useState([]);

  // Load registered teams from supabase
  useEffect(() => {
    const fetchTeams = async () => {
      const { data } = await supabase.from("teams").select("*");
      setRegisteredTeams(data || []);
    };
    fetchTeams();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check max 16 teams
    if (registeredTeams.length >= 16) {
      alert("Registrations are closed. Maximum 16 teams reached.");
      return;
    }

    // Check empty fields
    if (!teamName.trim()) {
      alert("Team name is required.");
      return;
    }

    for (const [key, value] of Object.entries(leader)) {
      if (!value.trim()) {
        alert(`Leader ${key} is required.`);
        return;
      }
    }

    for (let i = 0; i < members.length; i++) {
      const member = members[i];
      for (const [key, value] of Object.entries(member)) {
        if (!value.trim()) {
          alert(`Member ${i + 1} ${key} is required.`);
          return;
        }
      }
    }

    // Check for unique team name
    if (registeredTeams.some((team) => team.team_name.toLowerCase() === teamName.toLowerCase())) {
      alert("Team name already exists. Please choose a unique name.");
      return;
    }

    setIsLoading(true);

    const { error } = await supabase.from("teams").insert([
      {
        team_name: teamName,
        leader,
        members,
        map_preferences: mapPreferences.map((map, i) => ({ map: map.name, priority: i + 1 })),
      },
    ]);

    setIsLoading(false);

    if (error) {
      console.error("Insert error:", error);
      if (error.message.includes("unique_team_name")) alert("Team name already exists. Please choose another.");
      else if (error.message.includes("Registrations closed")) alert("Registrations are closed. Maximum 16 teams reached.");
      else alert("Something went wrong. Try again later.");
    } else {
      setRegisteredTeamName(teamName);
      setIsSuccess(true);
    }
  };

  // ----------------- SUCCESS SCREEN -----------------
  if (isSuccess) {
    return (
      <div className="bg-black text-white min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg text-center bg-gray-800/50 backdrop-blur-sm border-2 border-green-500 rounded-lg p-8 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
          <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <h2 className="text-3xl font-bold mb-2">Registered Successfully!</h2>
          <p className="text-gray-300 mb-6">
            Your squad, <span className="font-bold text-green-400">{registeredTeamName}</span>, is now registered.
          </p>
          <p className="text-gray-400">Please take  <span className="font-semibold text-gray-200">screenshot of this page (Along with time and date)</span> for emergency cases.</p>
        </div>
      </div>
    );
  }

  // ----------------- MAIN FORM -----------------
  return (
    <div className="bg-black text-white min-h-screen flex items-center justify-center p-4 font-sans" style={{ background: "radial-gradient(circle at top, #1a0000 0%, #000000 40%)" }}>
      <div className="w-full max-w-2xl bg-gray-800/50 backdrop-blur-sm border-2 border-red-500/50 rounded-lg p-8 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-red-500 tracking-wider uppercase">Register your squad!</h1>
          <p className="text-gray-400 mt-2">Assemble your squad and enter the arena.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-white border-l-4 border-red-500 pl-4">Team Details</h3>
            <FormInput id="teamName" label="Team Name" value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="e.g., Red Flowers" required />

            <GlowDivider logo={<img src={logoImage} alt="Logo" className="w-full h-full object-contain" />} logoSize="w-12 h-12" logoColor="text-red-400" />

            <h3 className="text-xl font-semibold text-white border-l-4 border-red-500 pl-4">Team Leader</h3>
            {Object.keys(leader).map((key) => (
              <FormInput
                key={key}
                id={`leader${key}`}
                label={`Leader ${key.charAt(0).toUpperCase() + key.slice(1)}`}
                value={leader[key]}
                onChange={(e) => setLeader({ ...leader, [key]: e.target.value })}
                placeholder={key}
                required
              />
            ))}

            <GlowDivider logo={<img src={logoImage} alt="Logo" className="w-full h-full object-contain" />} logoSize="w-12 h-12" logoColor="text-red-400" />

            <h3 className="text-xl font-semibold text-white border-l-4 border-red-500 pl-4">Team Members</h3>
            {members.map((m, idx) => (
              <div key={idx} className="border border-gray-600 p-4 rounded-lg mb-4">
                <h4 className="text-lg font-semibold text-red-400 mb-2">Member {idx + 1}</h4>
                {Object.keys(m).map((key) => (
                  <FormInput
                    key={key}
                    id={`member${idx}${key}`}
                    label={key.toUpperCase()}
                    value={m[key]}
                    onChange={(e) => {
                      const copy = [...members];
                      copy[idx][key] = e.target.value;
                      setMembers(copy);
                    }}
                    placeholder={key}
                    required
                  />
                ))}
              </div>
            ))}

            <GlowDivider logo={<img src={logoImage} alt="Logo" className="w-full h-full object-contain" />} logoSize="w-12 h-12" logoColor="text-red-400" />

            <h3 className="text-xl font-semibold text-white border-l-4 border-red-500 pl-4">Map Preferences</h3>
            <MapPreferenceBoard maps={mapPreferences} onMapsChange={setMapPreferences} />

            <div className="mt-8">
              <button
                type="submit"
                disabled={isLoading || registeredTeams.length >= 16}
                className={`w-full py-4 px-6 rounded-lg font-bold text-lg tracking-wider uppercase transition-all duration-300 ${
                  registeredTeams.length >= 16
                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-700 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)] hover:shadow-[0_0_20px_rgba(239,68,68,0.7)]"
                }`}
              >
                {registeredTeams.length >= 16 ? "Registrations Closed (16/16 Teams)" : isLoading ? "Registering..." : "Register Team"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
    